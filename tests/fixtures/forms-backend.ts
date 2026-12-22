/**
 * In-memory stand-ins for the three things the form tests may fake: the Neon
 * driver, `fetch` to Mailyte and `after` from next/server. They mirror the SQL in
 * lib/forms/store.ts; an unknown query throws, so extend `runQuery` with the store.
 */
export interface FakeRow {
  id: string;
  kind: string;
  payload: Record<string, unknown>;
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
  sent: [] as SentRequest[],
  databaseError: null as Error | null,
  /** What Mailyte answers next; throw to simulate a network failure. */
  mailyte: (): Response => Response.json({ success: true }),
  jobs: [] as (() => unknown)[],

  reset() {
    this.rows.clear();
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
    const [id, kind, payload] = values as string[];
    if (backend.rows.has(id)) throw new Error("duplicate key");
    backend.rows.set(id, {
      id,
      kind,
      payload: JSON.parse(payload),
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
