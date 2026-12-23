import { randomBytes } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type {
  ContactInput,
  PrivacyRequestInput,
  PrivacyRequestType,
} from "@/lib/contracts/forms";
import type { Signup } from "./newsletter";

type Form =
  | { kind: "contact" | "accessibility"; payload: ContactInput }
  | { kind: "privacy"; payload: PrivacyRequestInput };

/** Rows that are only an email to send, created by the site itself. */
type Notice =
  | {
      kind: "privacy_confirmation";
      payload: {
        /** The request it confirms. */
        request: string;
        email: string;
        requestType: PrivacyRequestType;
      };
    }
  | { kind: "suspicious_digest"; payload: Record<string, never> };

type NewsletterSignup = { kind: "newsletter"; payload: Signup };

type Content = Form | Notice | NewsletterSignup;

export type Submission = { id: string; suspicious?: boolean } & Content;

type Stored = { id: string; suspicious: boolean; created_at: Date };
export type StoredForm = Stored & Form;
export type StoredSubmission = Stored & Content;

type StoredKind = Submission["kind"];

/** Days a delivered submission is kept, counted from when it was sent. */
const RETENTION_DAYS: Record<StoredKind, number | null> = {
  contact: 90,
  accessibility: 90,
  newsletter: 30,
  // Not by delivery: 24 months from completed_at, set by hand. See deleteExpired.
  privacy: null,
  // Together with the request it confirms.
  privacy_confirmation: null,
  suspicious_digest: 90,
};

/**
 * What waits together: signups go to Shopify, everything else leaves through
 * Mailyte, and so does the failure alert.
 */
export type Queue = "newsletter" | "mail";

export const queueOf = (kind: StoredKind): Queue =>
  kind === "newsletter" ? "newsletter" : "mail";

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** `<app>-<ULID>`, the only shape Mailyte accepts as an Idempotency-Key. */
export function newSubmissionId(): string {
  let time = Date.now();
  let ulid = "";
  for (let i = 0; i < 10; i++) {
    ulid = CROCKFORD[time % 32] + ulid;
    time = Math.floor(time / 32);
  }
  for (const byte of randomBytes(16)) ulid += CROCKFORD[byte % 32];
  return `web-${ulid}`;
}

/** The part of the D1 API used here: Cloudflare's own types clash with the DOM ones. */
interface Statement {
  bind(...values: (string | number)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

interface Database {
  prepare(sql: string): Statement;
  /** One transaction: all or nothing. */
  batch(statements: Statement[]): Promise<unknown>;
}

declare global {
  interface CloudflareEnv {
    /** The D1 database bound in wrangler.jsonc. Tables in db/. */
    FORMS_DB?: Database;
  }
}

/** Only the published Worker has it: previews, `next dev` and `next start` do not. */
function binding() {
  try {
    return getCloudflareContext().env.FORMS_DB;
  } catch {
    return undefined;
  }
}

export const hasDatabase = () => binding() !== undefined;

function database() {
  const db = binding();
  if (!db) throw new Error("No forms database");
  return db;
}

const MINUTE = 60_000;

/** The stored format of every time. Fixed width, so the database compares it as text. */
const time = (offset = 0) => new Date(Date.now() + offset).toISOString();

/** A stored time plus the bound modifier, such as "+90 days", in the same format. */
const shifted = (column: string) =>
  `strftime('%Y-%m-%dT%H:%M:%fZ', ${column}, ?)`;

/**
 * Suspicious privacy and accessibility requests, which only leave inside a
 * digest.
 */
const ONLY_IN_DIGEST = `(suspicious and kind in ('privacy', 'accessibility'))`;

const COLUMNS = "id, kind, payload, suspicious, created_at";

type Row = {
  id: string;
  kind: string;
  payload: string;
  suspicious: number;
  created_at: string;
};

const parsed = ({ payload, suspicious, created_at, ...row }: Row) => ({
  ...row,
  payload: JSON.parse(payload),
  suspicious: suspicious === 1,
  created_at: new Date(created_at),
});

const insert = (
  db: Database,
  { id, kind, payload, suspicious = false }: Submission
) =>
  db
    .prepare(
      `insert into form_submissions
        (id, kind, payload, suspicious, next_attempt_at, created_at)
      values (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      kind,
      // SQLite's text functions stop at a NUL, and nobody types one on purpose.
      JSON.stringify(payload, (_key, value) =>
        typeof value === "string" ? value.replaceAll("\0", "") : value
      ),
      Number(suspicious),
      time(),
      time()
    );

/** Resolves only once every submission is stored; throws, storing none, otherwise. */
export async function saveSubmission(...submissions: Submission[]) {
  const db = database();
  await db.batch(submissions.map((submission) => insert(db, submission)));
}

/**
 * Reserves a due submission for one delivery, or returns null when it is taken,
 * delivered or not due yet. An abandoned reservation is due again in 10 minutes.
 */
export async function claimSubmission(
  id: string
): Promise<StoredSubmission | null> {
  const row = await database()
    .prepare(
      `update form_submissions
      set attempts = attempts + 1, next_attempt_at = ?
      where id = ? and status = 'pending' and next_attempt_at <= ?
        and not ${ONLY_IN_DIGEST}
      returning ${COLUMNS}`
    )
    .bind(time(10 * MINUTE), id, time())
    .first<Row>();
  return row && (parsed(row) as StoredSubmission);
}

export async function markDelivered({
  id,
  kind,
}: {
  id: string;
  kind: StoredKind;
}) {
  const db = database();
  const days = RETENTION_DAYS[kind];
  if (kind === "suspicious_digest") {
    // The digest and its requests in one statement. For privacy, delivered is not complete.
    await db
      .prepare(
        `update form_submissions
        set status = 'delivered',
          completed_at = case when kind <> 'privacy' then ? end,
          delete_after = case when kind <> 'privacy'
            then ${shifted("created_at")} end
        where status = 'pending' and (id = ? or digest_id = ?)`
      )
      .bind(time(), `+${days} days`, id, id)
      .run();
    return;
  }
  if (days === null) {
    await db
      .prepare(`update form_submissions set status = 'delivered' where id = ?`)
      .bind(id)
      .run();
    return;
  }
  await db
    .prepare(
      `update form_submissions
      set status = 'delivered', completed_at = ?,
        delete_after = ${shifted("created_at")}
      where id = ?`
    )
    .bind(time(), `+${days} days`, id)
    .run();
}

/** Stops retrying. The row waits for the next alert and never expires on its own. */
export async function markFailed(id: string, code: string) {
  await database()
    .prepare(
      `update form_submissions
      set status = 'failed', failure_code = ?, next_attempt_at = ?
      where id = ?`
    )
    .bind(code, time(), id)
    .run();
}

/** Nothing in this queue goes out before the time the service asked for. */
export async function postponeQueue(queue: Queue, seconds: number) {
  await database()
    .prepare(
      `update form_submissions
      set next_attempt_at = max(next_attempt_at, ?)
      where status <> 'delivered'
        and (kind = 'newsletter' and status = 'pending') = ?`
    )
    .bind(time(seconds * 1000), Number(queue === "newsletter"))
    .run();
}

/** Longest waiting first, so one that keeps failing cannot block the others. */
export async function listDueSubmissions(queue: Queue): Promise<string[]> {
  // shortcut: 20 per queue and run fits one scheduled run; raise it if the queue ever grows.
  const { results } = await database()
    .prepare(
      `select id from form_submissions
      where status = 'pending' and next_attempt_at <= ?
        and (kind = 'newsletter') = ?
        and not ${ONLY_IN_DIGEST}
      order by next_attempt_at limit 20`
    )
    .bind(time(), Number(queue === "newsletter"))
    .all<{ id: string }>();
  return results.map((row) => row.id);
}

/**
 * Puts the suspicious requests that wait for a digest in a new one, stored under
 * `id` and delivered like any submission: a retry has the same key and content.
 * One transaction, so overlapping runs cannot take the same request. Waits while
 * another digest is pending, so an outage does not end in a pile of them.
 */
export async function createSuspiciousDigest(id: string) {
  const db = database();
  // shortcut: 50 per run keeps the email readable; raise it if robots ever send more than 2,400 a day.
  await db.batch([
    db
      .prepare(
        `update form_submissions set digest_id = ?
        where id in (
          select id from form_submissions
          where ${ONLY_IN_DIGEST}
            and status = 'pending' and digest_id is null
            and not exists (
              select 1 from form_submissions
              where kind = 'suspicious_digest' and status = 'pending')
          order by created_at limit 50)`
      )
      .bind(id),
    db
      .prepare(
        `insert into form_submissions
          (id, kind, payload, next_attempt_at, created_at)
        select ?, 'suspicious_digest', '{}', ?, ?
        where exists (select 1 from form_submissions where digest_id = ?)`
      )
      .bind(id, time(), time(), id),
  ]);
}

export async function listDigest(id: string): Promise<StoredForm[]> {
  const { results } = await database()
    .prepare(
      `select ${COLUMNS} from form_submissions
      where digest_id = ? order by created_at, id`
    )
    .bind(id)
    .all<Row>();
  return results.map((row) => parsed(row) as StoredForm);
}

/**
 * Reserves the failures nobody was told about, the same way as a delivery: if
 * the alert does not go out, they are due again in 10 minutes.
 */
export async function claimUnreportedFailures() {
  const { results } = await database()
    .prepare(
      `update form_submissions set next_attempt_at = ?
      where status = 'failed' and alerted_at is null and next_attempt_at <= ?
      returning id, kind, failure_code`
    )
    .bind(time(10 * MINUTE), time())
    .all<{ id: string; kind: string; failure_code: string }>();
  return results;
}

export async function markReported(ids: string[]) {
  await database()
    .prepare(
      `update form_submissions set alerted_at = ?
      where id in (select value from json_each(?))`
    )
    .bind(time(), JSON.stringify(ids))
    .run();
}

/** The only place that deletes submissions. Pending and failed ones never expire. */
export async function deleteExpired() {
  await database()
    .prepare(
      `delete from form_submissions
      where status = 'delivered' and (
        delete_after <= ?1
        or (kind = 'privacy'
          and completed_at <= strftime('%Y-%m-%dT%H:%M:%fZ', ?1, '-24 months'))
        or (kind = 'privacy_confirmation' and not exists (
          select 1 from form_submissions as request
          where request.id = form_submissions.payload ->> 'request')))`
    )
    .bind(time())
    .run();
}

/**
 * Counts one submission against `key`, or returns false when `max` were already
 * accepted in the last `minutes`. One statement, so simultaneous submissions
 * cannot pass together. Refused attempts are not counted.
 */
export async function countSubmission(
  key: string,
  max: number,
  minutes: number
): Promise<boolean> {
  const counted = database()
    .prepare(
      `insert into form_rate_limits (key, hits, expires_at)
      values (?1, json_array(?2), ?3)
      on conflict (key) do update
      set hits = json_insert(
          (select json_group_array(value) from json_each(form_rate_limits.hits)
            where value > ?4),
          '$[#]', ?2),
        expires_at = excluded.expires_at
      where (select count(*) from json_each(form_rate_limits.hits)
        where value > ?4) < ?5
      returning key`
    )
    .bind(key, time(), time(minutes * MINUTE), time(-minutes * MINUTE), max)
    .first();
  // The visitor is waiting and the counter is optional, so give up early.
  const tooSlow = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Counter timed out")), 3_000);
  });
  return (await Promise.race([counted, tooSlow])) !== null;
}

/**
 * Deletes finished counters. The 47 hours cover an address that writes every day:
 * its row is renewed each time, but no entry may reach 48 hours.
 */
export async function purgeCounters() {
  await database()
    .prepare(
      `delete from form_rate_limits
      where expires_at <= ? or hits ->> 0 <= ?`
    )
    .bind(time(), time(-47 * 60 * MINUTE))
    .run();
}
