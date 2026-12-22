import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { ContactInput } from "@/lib/contracts/forms";
import type { Signup } from "./newsletter";

export type Submission = { id: string; suspicious?: boolean } & (
  | { kind: "contact" | "accessibility"; payload: ContactInput }
  | { kind: "newsletter"; payload: Signup }
);

type StoredKind = Submission["kind"] | "privacy";

/** Days a delivered submission is kept, counted from when it was sent. */
const RETENTION_DAYS: Record<StoredKind, number | null> = {
  contact: 90,
  accessibility: 90,
  newsletter: 30,
  // Not by delivery: 24 months from completed_at, set by hand. See deleteExpired.
  privacy: null,
};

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

/** Resolves only once the submission is stored; throws otherwise. */
export async function saveSubmission({
  id,
  kind,
  payload,
  suspicious = false,
}: Submission) {
  const sql = database();
  await sql`
    insert into form_submissions (id, kind, payload, suspicious)
    values (${id}, ${kind}, ${JSON.stringify(payload)}::jsonb, ${suspicious})`;
}

/**
 * Reserves a due submission for one delivery, or returns null when it is taken,
 * delivered or not due yet. An abandoned reservation is due again in 10 minutes.
 */
export async function claimSubmission(id: string): Promise<Submission | null> {
  const sql = database();
  const rows = await sql`
    update form_submissions
    set attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes'
    where id = ${id} and status = 'pending' and next_attempt_at <= now()
    returning id, kind, payload`;
  return (rows[0] as Submission | undefined) ?? null;
}

export async function markDelivered({
  id,
  kind,
}: {
  id: string;
  kind: StoredKind;
}) {
  const sql = database();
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

/** Mailyte limits the whole key, so nothing goes out before the time it asked for. */
export async function postponeQueue(seconds: number) {
  const sql = database();
  await sql`
    update form_submissions
    set next_attempt_at =
      greatest(next_attempt_at, now() + make_interval(secs => ${seconds}::int))
    where status <> 'delivered'`;
}

/** Longest waiting first, so one that keeps failing cannot block the others. */
export async function listDueSubmissions(): Promise<string[]> {
  const sql = database();
  // shortcut: 20 per run fits the 300 s function limit; raise it if the queue ever grows.
  const rows = await sql`
    select id from form_submissions
    where status = 'pending' and next_attempt_at <= now()
    order by next_attempt_at limit 20`;
  return rows.map((row) => row.id as string);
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
      or (kind = 'privacy' and completed_at <= now() - interval '24 months'))`;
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
