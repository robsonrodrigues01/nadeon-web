import { readFileSync } from "node:fs";
// @ts-expect-error @types/node 20 does not know this module yet.
import { DatabaseSync } from "node:sqlite";
import { vi } from "vitest";

/**
 * In-memory stand-ins for the three things the form tests may fake: the D1
 * database, `fetch` to Mailyte and Shopify, and `after` from next/server. The SQL of
 * lib/forms/store.ts runs for real, in SQLite with the tables of db/. `backend.rows`
 * and `backend.counters` are the stored data: change them to prepare a test.
 *
 * Importing this file also fakes `next/headers`: set `backend.ip` to change the
 * visitor. `reset()` sets CRON_SECRET, the key of the counter hashes, and the
 * Turnstile keys. A contact submission then needs `[TURNSTILE_FIELD]: ROBOT_CHECK`.
 */
vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers(backend.ip ? { "cf-connecting-ip": backend.ip } : {}),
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
  failureCode: string | null;
  alertedAt: number | null;
  digestId?: string | null;
}

export interface SentRequest {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

export interface FakeCustomer {
  id: string;
  marketingState: string;
  tags: string[];
  consent?: Record<string, unknown>;
  /** By `namespace.key`. */
  metafields: Record<string, string>;
}

/** The token the fake Siteverify accepts. */
export const ROBOT_CHECK = "valid-token";

let tokens = 0;

export const backend = {
  rows: new Map<string, FakeRow>(),
  counters: new Map<string, { hits: number[]; expiresAt: number }>(),
  counterError: null as Error | null,
  ip: "203.0.113.7" as string | null,
  /** Requests to Mailyte. */
  sent: [] as SentRequest[],
  /** Requests to Siteverify. */
  verified: [] as SentRequest[],
  /** False is a server without the binding, such as a preview. */
  hasDatabase: true,
  databaseError: null as Error | null,
  /** What Mailyte answers next; throw to simulate a network failure. */
  mailyte: (): Response => Response.json({ success: true }),
  /** What Siteverify answers next; throw to simulate a network failure. */
  siteverify: siteverify as (token: unknown) => Response | Promise<Response>,
  /** Customers in Shopify, by email. */
  customers: new Map<string, FakeCustomer>(),
  /** Requests to the Shopify Admin API, without the ones for a token. */
  shopifySent: [] as SentRequest[],
  /** The only token Shopify accepts. It changes in reset(), so one kept from another test is stale. */
  shopifyToken: "shpat_0",
  /** Answers instead of the fake Shopify; undefined lets it answer. Throw to simulate a network failure. */
  shopify: (() => undefined) as (
    request: SentRequest
  ) => Response | undefined | Promise<Response | undefined>,
  jobs: [] as (() => unknown)[],

  reset() {
    this.rows.clear();
    this.counters.clear();
    this.counterError = null;
    this.ip = "203.0.113.7";
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "test-site-key");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-turnstile-secret");
    this.sent = [];
    this.verified = [];
    this.siteverify = siteverify;
    this.hasDatabase = true;
    this.databaseError = null;
    this.mailyte = () => Response.json({ success: true });
    this.customers.clear();
    this.shopifySent = [];
    this.shopifyToken = `shpat_${++tokens}`;
    this.shopify = () => undefined;
    this.jobs = [];
  },

  /** Runs what the action left for after the response. */
  async runAfterResponse() {
    for (const job of this.jobs.splice(0)) await job();
  },
};

const sqlite = new DatabaseSync(":memory:");
sqlite.exec(readFileSync("db/001_forms.sql", "utf8"));

const iso = (ms: number | null) =>
  ms === null ? null : new Date(ms).toISOString();
const ms = (text: string | null) => (text === null ? null : Date.parse(text));

function load() {
  sqlite.exec("delete from form_submissions; delete from form_rate_limits");
  const row = sqlite.prepare(
    `insert into form_submissions values (${Array(13).fill("?").join(", ")})`
  );
  for (const r of backend.rows.values())
    row.run(
      r.id,
      r.kind,
      JSON.stringify(r.payload),
      r.status,
      Number(r.suspicious),
      r.attempts,
      iso(r.nextAttemptAt),
      iso(r.createdAt),
      iso(r.completedAt),
      iso(r.deleteAfter),
      r.failureCode,
      iso(r.alertedAt),
      r.digestId ?? null
    );
  const counter = sqlite.prepare(
    "insert into form_rate_limits values (?, ?, ?)"
  );
  for (const [key, { hits, expiresAt }] of backend.counters)
    counter.run(key, JSON.stringify(hits.map(iso)), iso(expiresAt));
}

/** Changes the rows in place, so a test can keep one and look at it later. */
function unload() {
  const stored = sqlite
    .prepare("select * from form_submissions order by rowid")
    .all();
  const ids = new Set(stored.map((r: { id: string }) => r.id));
  for (const id of backend.rows.keys())
    if (!ids.has(id)) backend.rows.delete(id);
  for (const r of stored) {
    const row = backend.rows.get(r.id) ?? ({} as FakeRow);
    backend.rows.set(
      r.id,
      Object.assign(row, {
        id: r.id,
        kind: r.kind,
        payload: JSON.parse(r.payload),
        suspicious: r.suspicious === 1,
        status: r.status,
        attempts: r.attempts,
        nextAttemptAt: ms(r.next_attempt_at),
        createdAt: ms(r.created_at),
        completedAt: ms(r.completed_at),
        deleteAfter: ms(r.delete_after),
        failureCode: r.failure_code,
        alertedAt: ms(r.alerted_at),
        digestId: r.digest_id,
      })
    );
  }
  backend.counters.clear();
  for (const r of sqlite.prepare("select * from form_rate_limits").all())
    backend.counters.set(r.key, {
      hits: JSON.parse(r.hits).map(ms),
      expiresAt: Date.parse(r.expires_at),
    });
}

interface Statement {
  sql: string;
  values: unknown[];
}

/** Like D1's batch: one transaction, all or nothing. */
async function execute(statements: Statement[]) {
  if (backend.databaseError) throw backend.databaseError;
  if (
    backend.counterError &&
    statements.some(({ sql }) => sql.includes("form_rate_limits"))
  )
    throw backend.counterError;
  load();
  sqlite.exec("begin");
  try {
    const results = statements.map(({ sql, values }) => ({
      results: sqlite.prepare(sql).all(...values),
    }));
    sqlite.exec("commit");
    unload();
    return results;
  } catch (error) {
    sqlite.exec("rollback");
    throw error;
  }
}

const prepare = (sql: string, values: unknown[] = []) => ({
  sql,
  values,
  bind: (...bound: unknown[]) => prepare(sql, bound),
  all: async () => (await execute([{ sql, values }]))[0],
  run: async () => (await execute([{ sql, values }]))[0],
  first: async () => (await execute([{ sql, values }]))[0].results[0] ?? null,
});

// Where the Worker leaves its bindings for getCloudflareContext().
Object.assign(globalThis, {
  [Symbol.for("__cloudflare-context__")]: {
    env: {
      get FORMS_DB() {
        return backend.hasDatabase ? { prepare, batch: execute } : undefined;
      },
    },
  },
});

export function after(job: () => unknown) {
  backend.jobs.push(job);
}

/** Answers copied from the Cloudflare docs, "Validate the token". */
function siteverify(token: unknown): Response {
  return Response.json(
    token === ROBOT_CHECK
      ? {
          success: true,
          "error-codes": [],
          hostname: "nadeonlabs.com",
          action: "contact",
        }
      : {
          success: false,
          "error-codes": [
            token ? "invalid-input-response" : "missing-input-response",
          ],
        }
  );
}

export const SHOP = "https://test-shop.myshopify.com/admin";

/** Shapes from the Admin API 2026-10 schema and the client credentials docs. */
async function shopifyAdmin(request: SentRequest): Promise<Response> {
  const isToken = request.url === `${SHOP}/oauth/access_token`;
  if (!isToken) backend.shopifySent.push(request);
  const override = await backend.shopify(request);
  if (override) return override;
  if (isToken)
    return Response.json({
      access_token: backend.shopifyToken,
      scope: "write_customers",
      expires_in: 86399,
    });
  if (request.headers["x-shopify-access-token"] !== backend.shopifyToken)
    return Response.json({ errors: "Invalid API key" }, { status: 401 });

  const { query, variables } = request.body as {
    query: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    variables: any;
  };
  if (query.includes("customerByIdentifier")) {
    const found = backend.customers.get(variables.email);
    return Response.json({
      data: {
        customerByIdentifier: found
          ? {
              id: found.id,
              defaultEmailAddress: { marketingState: found.marketingState },
            }
          : null,
      },
    });
  }
  if (query.includes("customerCreate")) {
    const { email, tags, emailMarketingConsent, metafields } = variables.input;
    if (backend.customers.has(email))
      return shopifyRefusal("Email has already been taken");
    backend.customers.set(email, {
      id: `gid://shopify/Customer/${backend.customers.size + 1}`,
      marketingState: emailMarketingConsent.marketingState,
      tags,
      consent: emailMarketingConsent,
      metafields: Object.fromEntries(
        metafields.map((m: Record<string, string>) => [
          `${m.namespace}.${m.key}`,
          m.value,
        ])
      ),
    });
    return Response.json({ data: { customerCreate: { userErrors: [] } } });
  }
  const { id, tags = [], metafields = [], consent } = variables;
  const customer = [...backend.customers.values()].find((c) => c.id === id);
  if (query.includes("customer(id:"))
    return Response.json({
      data: {
        customer: customer
          ? {
              tags: customer.tags,
              defaultEmailAddress: { marketingState: customer.marketingState },
            }
          : null,
      },
    });
  // The tags of one line of news are written into the query.
  const lines = [
    ...query.matchAll(
      /(tagsAdd|tagsRemove)\(id: \$id, tags: \["([\w-]+)"\]\)/g
    ),
  ];
  if (customer && lines.length > 0) {
    for (const [, operation, tag] of lines) {
      customer.tags = customer.tags.filter((t) => t !== tag);
      if (operation === "tagsAdd") customer.tags.push(tag);
    }
    return Response.json({ data: { human: { userErrors: [] } } });
  }
  if (customer && query.includes("customerEmailMarketingConsentUpdate")) {
    customer.tags.push(...tags);
    for (const m of metafields)
      customer.metafields[`${m.namespace}.${m.key}`] = m.value;
    customer.marketingState = consent?.marketingState ?? "UNSUBSCRIBED";
    customer.consent = consent;
    return Response.json({
      data: {
        tagsAdd: { userErrors: [] },
        metafieldsSet: { userErrors: [] },
        customerEmailMarketingConsentUpdate: { userErrors: [] },
      },
    });
  }
  throw new Error(`Operation not covered by the fake Shopify: ${query}`);
}

export const shopifyRefusal = (message: string, field = ["email"]) =>
  Response.json({
    data: { customerCreate: { userErrors: [{ field, message }] } },
  });

export async function fakeFetch(url: string | URL, init?: RequestInit) {
  const request = {
    url: String(url),
    headers: Object.fromEntries(new Headers(init?.headers)),
    body:
      init?.body instanceof URLSearchParams
        ? Object.fromEntries(init.body)
        : JSON.parse(String(init?.body)),
  };
  const { hostname } = new URL(request.url);
  if (hostname === "challenges.cloudflare.com") {
    backend.verified.push(request);
    return backend.siteverify(request.body.response);
  }
  if (hostname.endsWith(".myshopify.com")) return shopifyAdmin(request);
  backend.sent.push(request);
  return backend.mailyte();
}
