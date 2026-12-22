import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { ContactInput } from "@/lib/contracts/forms";

export type Submission = {
  id: string;
  kind: "contact" | "accessibility";
  payload: ContactInput;
  suspicious?: boolean;
};

/** Days a delivered submission is kept, counted from when it was sent. */
const RETENTION_DAYS: Record<Submission["kind"], number> = {
  contact: 90,
  accessibility: 90,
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

export async function markDelivered({ id, kind }: Submission) {
  const sql = database();
  await sql`
    update form_submissions
    set status = 'delivered', completed_at = now(),
      delete_after = created_at + make_interval(days => ${RETENTION_DAYS[kind]}::int)
    where id = ${id}`;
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
