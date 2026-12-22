import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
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
 * What waits together when Mailyte asks for time. Its form has limits of its
 * own, apart from the ones for sending; those also hold the failure alert.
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

function database(timeout = 10_000) {
  return neon(process.env.DATABASE_URL ?? "", {
    fetchOptions: { signal: AbortSignal.timeout(timeout) },
  });
}

/**
 * Suspicious privacy and accessibility requests, which only leave inside a
 * digest. A fragment to embed in a query, never to await.
 */
const onlyInDigest = (sql: ReturnType<typeof database>) =>
  sql`(suspicious and kind in ('privacy', 'accessibility'))`;

/** Resolves only once every submission is stored; throws, storing none, otherwise. */
export async function saveSubmission(...submissions: Submission[]) {
  const sql = database();
  const entries = submissions.map(
    ({ id, kind, payload, suspicious = false }) => ({
      id,
      kind,
      payload,
      suspicious,
    })
  );
  // jsonb refuses NUL characters, and nobody types one on purpose.
  const json = JSON.stringify(entries, (_key, value) =>
    typeof value === "string" ? value.replaceAll("\0", "") : value
  );
  await sql`
    insert into form_submissions (id, kind, payload, suspicious)
    select id, kind, payload, suspicious
    from jsonb_to_recordset(${json}::jsonb)
      as entry(id text, kind text, payload jsonb, suspicious boolean)`;
}

/**
 * Reserves a due submission for one delivery, or returns null when it is taken,
 * delivered or not due yet. An abandoned reservation is due again in 10 minutes.
 */
export async function claimSubmission(
  id: string
): Promise<StoredSubmission | null> {
  const sql = database();
  const rows = await sql`
    update form_submissions
    set attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes'
    where id = ${id} and status = 'pending' and next_attempt_at <= now()
      and not ${onlyInDigest(sql)}
    returning id, kind, payload, suspicious, created_at`;
  return (rows[0] as StoredSubmission | undefined) ?? null;
}

export async function markDelivered({
  id,
  kind,
}: {
  id: string;
  kind: StoredKind;
}) {
  const sql = database();
  if (kind === "suspicious_digest") {
    // The digest and its requests in one statement. For privacy, delivered is not complete.
    await sql`
      update form_submissions
      set status = 'delivered',
        completed_at = case when kind <> 'privacy' then now() end,
        delete_after = case when kind <> 'privacy'
          then created_at + make_interval(days => ${RETENTION_DAYS[kind]}::int) end
      where status = 'pending' and (id = ${id} or digest_id = ${id})`;
    return;
  }
  const days = RETENTION_DAYS[kind];
  if (days === null) {
    await sql`
      update form_submissions set status = 'delivered' where id = ${id}`;
    return;
  }
  await sql`
    update form_submissions
    set status = 'delivered', completed_at = now(),
      delete_after = created_at + make_interval(days => ${days}::int)
    where id = ${id}`;
}

/** Stops retrying. The row waits for the next alert and never expires on its own. */
export async function markFailed(id: string, code: string) {
  const sql = database();
  await sql`
    update form_submissions
    set status = 'failed', failure_code = ${code}, next_attempt_at = now()
    where id = ${id}`;
}

/** Nothing in this queue goes out before the time Mailyte asked for. */
export async function postponeQueue(queue: Queue, seconds: number) {
  const sql = database();
  await sql`
    update form_submissions
    set next_attempt_at =
      greatest(next_attempt_at, now() + make_interval(secs => ${seconds}::int))
    where status <> 'delivered'
      and (kind = 'newsletter' and status = 'pending') = ${queue === "newsletter"}::boolean`;
}

/** Longest waiting first, so one that keeps failing cannot block the others. */
export async function listDueSubmissions(queue: Queue): Promise<string[]> {
  const sql = database();
  // shortcut: 20 per queue and run fits the 300 s function limit; raise it if the queue ever grows.
  const rows = await sql`
    select id from form_submissions
    where status = 'pending' and next_attempt_at <= now()
      and (kind = 'newsletter') = ${queue === "newsletter"}::boolean
      and not ${onlyInDigest(sql)}
    order by next_attempt_at limit 20`;
  return rows.map((row) => row.id as string);
}

/**
 * Puts the suspicious requests that wait for a digest in a new one, stored under
 * `id` and delivered like any submission: a retry has the same key and content.
 * One statement, so overlapping runs cannot take the same request. Waits while
 * another digest is pending, so an outage does not end in a pile of them.
 */
export async function createSuspiciousDigest(id: string) {
  const sql = database();
  // shortcut: 50 per run keeps the email readable; raise it if robots ever send more than 2,400 a day.
  await sql`
    with batch as (
      update form_submissions set digest_id = ${id}
      where digest_id is null and id in (
        select id from form_submissions
        where ${onlyInDigest(sql)}
          and status = 'pending' and digest_id is null
          and not exists (
            select from form_submissions
            where kind = 'suspicious_digest' and status = 'pending')
        order by created_at limit 50)
      returning id)
    insert into form_submissions (id, kind, payload)
    select ${id}, 'suspicious_digest', '{}'::jsonb
    where exists (select from batch)`;
}

export async function listDigest(id: string): Promise<StoredForm[]> {
  const sql = database();
  const rows = await sql`
    select id, kind, payload, suspicious, created_at from form_submissions
    where digest_id = ${id} order by created_at, id`;
  return rows as StoredForm[];
}

/**
 * Reserves the failures nobody was told about, the same way as a delivery: if
 * the alert does not go out, they are due again in 10 minutes.
 */
export async function claimUnreportedFailures() {
  const sql = database();
  const rows = await sql`
    update form_submissions
    set next_attempt_at = now() + interval '10 minutes'
    where status = 'failed' and alerted_at is null and next_attempt_at <= now()
    returning id, kind, failure_code`;
  return rows as { id: string; kind: string; failure_code: string }[];
}

export async function markReported(ids: string[]) {
  const sql = database();
  await sql`
    update form_submissions set alerted_at = now()
    where id = any(${ids}::text[])`;
}

/** The only place that deletes submissions. Pending and failed ones never expire. */
export async function deleteExpired() {
  const sql = database();
  await sql`
    delete from form_submissions
    where status = 'delivered' and (
      delete_after <= now()
      or (kind = 'privacy' and completed_at <= now() - interval '24 months')
      or (kind = 'privacy_confirmation' and not exists (
        select from form_submissions as request
        where request.id = form_submissions.payload->>'request')))`;
}

/**
 * Counts one submission against `key`, or returns false when `max` were already
 * accepted in the last `minutes`. One statement: the row lock keeps simultaneous
 * submissions from passing together. Refused attempts are not counted.
 */
export async function countSubmission(
  key: string,
  max: number,
  minutes: number
): Promise<boolean> {
  // The visitor is waiting and the counter is optional, so give up early.
  const sql = database(3_000);
  const rows = await sql`
    insert into form_rate_limits as counter (key, hits, expires_at)
    values (${key}, array[now()], now() + make_interval(mins => ${minutes}::int))
    on conflict (key) do update
    set hits = array_append(
        array(select hit from unnest(counter.hits) as hit
          where hit > now() - make_interval(mins => ${minutes}::int)),
        now()),
      expires_at = excluded.expires_at
    where (select count(*) from unnest(counter.hits) as hit
      where hit > now() - make_interval(mins => ${minutes}::int)) < ${max}::int
    returning key`;
  return rows.length > 0;
}

/**
 * Deletes finished counters. The 47 hours cover an address that writes every day:
 * its row is renewed each time, but no entry may reach 48 hours.
 */
export async function purgeCounters() {
  const sql = database();
  await sql`
    delete from form_rate_limits
    where expires_at <= now() or hits[1] <= now() - interval '47 hours'`;
}
