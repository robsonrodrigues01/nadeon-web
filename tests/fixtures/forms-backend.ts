import { vi } from "vitest";

/**
 * In-memory stand-ins for the three things the form tests may fake: the Neon
 * driver, `fetch` to Mailyte and `after` from next/server. They mirror the SQL in
 * lib/forms/store.ts; an unknown query throws, so extend `runQuery` with the store.
 *
 * Importing this file also fakes `next/headers`: set `backend.ip` to change the
 * visitor. `reset()` sets CRON_SECRET, the key of the counter hashes.
 */
vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers(backend.ip ? { "x-forwarded-for": backend.ip } : {}),
}));

export interface FakeRow {
  id: string;
  kind: string;
  payload: Record<string, unknown>;
  suspicious: boolean;
  status: "pending" | "delivered" | "failed";
  attempts: number;
  nextAttemptAt: number;
  createdAt: number;
  completedAt: number | null;
  deleteAfter: number | null;
}

export interface SentRequest {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

const MINUTE = 60_000;

export const backend = {
  rows: new Map<string, FakeRow>(),
  counters: new Map<string, { hits: number[]; expiresAt: number }>(),
  counterError: null as Error | null,
  ip: "203.0.113.7" as string | null,
  sent: [] as SentRequest[],
  databaseError: null as Error | null,
  /** What Mailyte answers next; throw to simulate a network failure. */
  mailyte: (): Response => Response.json({ success: true }),
  jobs: [] as (() => unknown)[],

  reset() {
    this.rows.clear();
    this.counters.clear();
    this.counterError = null;
    this.ip = "203.0.113.7";
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    this.sent = [];
    this.databaseError = null;
    this.mailyte = () => Response.json({ success: true });
    this.jobs = [];
  },

  /** Runs what the action left for after the response. */
  async runAfterResponse() {
    for (const job of this.jobs.splice(0)) await job();
  },
};

function runQuery(text: string, values: unknown[]) {
  if (backend.databaseError) throw backend.databaseError;
  const now = Date.now();

  if (text.startsWith("insert into form_submissions")) {
    const [id, kind, payload, suspicious] = values as [
      string,
      string,
      string,
      boolean,
    ];
    if (backend.rows.has(id)) throw new Error("duplicate key");
    backend.rows.set(id, {
      id,
      kind,
      payload: JSON.parse(payload),
      suspicious,
      status: "pending",
      attempts: 0,
      nextAttemptAt: now,
      createdAt: now,
      completedAt: null,
      deleteAfter: null,
    });
    return [];
  }

  if (text.includes("set attempts = attempts + 1")) {
    const row = backend.rows.get(values[0] as string);
    if (!row || row.status !== "pending" || row.nextAttemptAt > now) return [];
    row.attempts += 1;
    row.nextAttemptAt = now + 10 * MINUTE;
    return [{ id: row.id, kind: row.kind, payload: row.payload }];
  }

  if (text.includes("set status = 'delivered'")) {
    const [days, id] = values as [number, string];
    const row = backend.rows.get(id)!;
    row.status = "delivered";
    row.completedAt = now;
    row.deleteAfter = row.createdAt + days * 24 * 60 * MINUTE;
    return [];
  }

  if (text.includes("form_rate_limits")) return runCounterQuery(text, values);

  throw new Error(`Query not covered by the fake database: ${text}`);
}

function runCounterQuery(text: string, values: unknown[]) {
  if (backend.counterError) throw backend.counterError;
  const now = Date.now();

  if (text.startsWith("insert into form_rate_limits")) {
    const [key, minutes] = values as [string, number];
    const max = values.at(-1) as number;
    const live = (backend.counters.get(key)?.hits ?? []).filter(
      (hit) => hit > now - minutes * MINUTE
    );
    if (live.length >= max) return [];
    backend.counters.set(key, {
      hits: [...live, now],
      expiresAt: now + minutes * MINUTE,
    });
    return [{ key }];
  }

  if (text.startsWith("delete from form_rate_limits")) {
    for (const [key, { hits, expiresAt }] of backend.counters)
      if (expiresAt <= now || hits[0] <= now - 47 * 60 * MINUTE)
        backend.counters.delete(key);
    return [];
  }

  throw new Error(`Query not covered by the fake database: ${text}`);
}

export function neon(connectionString: string | undefined) {
  if (!connectionString) throw new Error("No database connection string");
  return async (strings: TemplateStringsArray, ...values: unknown[]) =>
    runQuery(strings.join("?").replace(/\s+/g, " ").trim(), values);
}

export function after(job: () => unknown) {
  backend.jobs.push(job);
}

export async function fakeFetch(url: string | URL, init?: RequestInit) {
  backend.sent.push({
    url: String(url),
    headers: Object.fromEntries(new Headers(init?.headers)),
    body: JSON.parse(String(init?.body)),
  });
  return backend.mailyte();
}
