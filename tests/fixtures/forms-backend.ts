import { vi } from "vitest";

/**
 * In-memory stand-ins for the three things the form tests may fake: the Neon
 * driver, `fetch` to Mailyte and Shopify, and `after` from next/server. They mirror the SQL in
 * lib/forms/store.ts; an unknown query throws, so extend `runQuery` with the store.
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

const MINUTE = 60_000;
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

const DIGEST = "suspicious_digest";

const onlyInDigest = ({ suspicious, kind }: FakeRow) =>
  suspicious && ["privacy", "accessibility"].includes(kind);

const selected = ({ id, kind, payload, suspicious, createdAt }: FakeRow) => ({
  id,
  kind,
  payload,
  suspicious,
  created_at: new Date(createdAt),
});

function insertRow(
  entry: Pick<FakeRow, "id" | "kind" | "payload" | "suspicious">
) {
  const now = Date.now();
  if (backend.rows.has(entry.id)) throw new Error("duplicate key");
  backend.rows.set(entry.id, {
    ...entry,
    status: "pending",
    attempts: 0,
    nextAttemptAt: now,
    createdAt: now,
    completedAt: null,
    deleteAfter: null,
    failureCode: null,
    alertedAt: null,
  });
}

function runQuery(text: string, values: unknown[]) {
  if (backend.databaseError) throw backend.databaseError;
  const now = Date.now();

  if (text.startsWith("insert into form_submissions")) {
    for (const entry of JSON.parse(values[0] as string, (_key, value) => {
      // As jsonb does with an escaped NUL character.
      if (typeof value === "string" && value.includes("\0"))
        throw new Error("unsupported Unicode escape sequence");
      return value;
    }))
      insertRow(entry);
    return [];
  }

  if (text.startsWith("with batch as (")) {
    const [id] = values as string[];
    const rows = [...backend.rows.values()];
    if (rows.some((r) => r.kind === DIGEST && r.status === "pending"))
      return [];
    const batch = rows
      .filter((r) => onlyInDigest(r) && r.status === "pending" && !r.digestId)
      .sort((a, b) => a.createdAt - b.createdAt)
      .slice(0, 50);
    for (const row of batch) row.digestId = id;
    if (batch.length > 0)
      insertRow({ id, kind: DIGEST, payload: {}, suspicious: false });
    return [];
  }

  if (text.includes("where digest_id = ?"))
    return [...backend.rows.values()]
      .filter((row) => row.digestId === values[0])
      .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
      .map(selected);

  if (text.includes("set attempts = attempts + 1")) {
    const row = backend.rows.get(values[0] as string);
    if (!row || row.status !== "pending" || row.nextAttemptAt > now) return [];
    if (onlyInDigest(row)) return [];
    row.attempts += 1;
    row.nextAttemptAt = now + 10 * MINUTE;
    return [selected(row)];
  }

  if (text.includes("set status = 'delivered' where")) {
    backend.rows.get(values[0] as string)!.status = "delivered";
    return [];
  }

  if (text.includes("or digest_id = ?")) {
    const [days, id] = values as [number, string];
    for (const row of backend.rows.values()) {
      if (row.status !== "pending" || (row.id !== id && row.digestId !== id))
        continue;
      row.status = "delivered";
      if (row.kind === "privacy") continue;
      row.completedAt = now;
      row.deleteAfter = row.createdAt + days * 24 * 60 * MINUTE;
    }
    return [];
  }

  if (text.includes("set status = 'delivered'")) {
    const [days, id] = values as [number, string];
    const row = backend.rows.get(id)!;
    row.status = "delivered";
    row.completedAt = now;
    row.deleteAfter = row.createdAt + days * 24 * 60 * MINUTE;
    return [];
  }

  if (text.includes("set status = 'failed'")) {
    const [code, id] = values as string[];
    const row = backend.rows.get(id)!;
    row.status = "failed";
    row.failureCode = code;
    row.nextAttemptAt = now;
    return [];
  }

  if (text.includes("greatest(next_attempt_at")) {
    const [seconds, newsletter] = values as [number, boolean];
    const until = now + seconds * 1000;
    for (const row of backend.rows.values())
      if (
        row.status !== "delivered" &&
        (row.kind === "newsletter" && row.status === "pending") === newsletter
      )
        row.nextAttemptAt = Math.max(row.nextAttemptAt, until);
    return [];
  }

  if (text.startsWith("select id from form_submissions")) {
    return [...backend.rows.values()]
      .filter((row) => row.status === "pending" && row.nextAttemptAt <= now)
      .filter((row) => (row.kind === "newsletter") === values[0])
      .filter((row) => !onlyInDigest(row))
      .sort((a, b) => a.nextAttemptAt - b.nextAttemptAt)
      .slice(0, 20)
      .map(({ id }) => ({ id }));
  }

  if (text.includes("where status = 'failed' and alerted_at is null")) {
    const due = [...backend.rows.values()].filter(
      (row) =>
        row.status === "failed" &&
        row.alertedAt === null &&
        row.nextAttemptAt <= now
    );
    for (const row of due) row.nextAttemptAt = now + 10 * MINUTE;
    return due.map(({ id, kind, failureCode }) => ({
      id,
      kind,
      failure_code: failureCode,
    }));
  }

  if (text.includes("set alerted_at = now()")) {
    for (const id of values[0] as string[])
      backend.rows.get(id)!.alertedAt = now;
    return [];
  }

  if (text.startsWith("delete from form_submissions")) {
    const cutoff = new Date(now);
    cutoff.setUTCMonth(cutoff.getUTCMonth() - 24);
    for (const row of backend.rows.values()) {
      const expired =
        (row.deleteAfter !== null && row.deleteAfter <= now) ||
        (row.kind === "privacy" &&
          row.completedAt !== null &&
          row.completedAt <= cutoff.getTime()) ||
        (row.kind === "privacy_confirmation" &&
          !backend.rows.has(String(row.payload.request)));
      if (row.status === "delivered" && expired) backend.rows.delete(row.id);
    }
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

/** Like the driver's: runs when awaited, and can be embedded in another query. */
class Query {
  constructor(
    private strings: readonly string[],
    private values: unknown[]
  ) {}

  private flat(): { text: string; values: unknown[] } {
    let text = this.strings[0];
    const values: unknown[] = [];
    this.values.forEach((value, i) => {
      const part =
        value instanceof Query ? value.flat() : { text: "?", values: [value] };
      text += part.text + this.strings[i + 1];
      values.push(...part.values);
    });
    return { text, values };
  }

  then<T, E>(
    resolve: (rows: unknown[]) => T | PromiseLike<T>,
    reject?: (reason: unknown) => E | PromiseLike<E>
  ) {
    const { text, values } = this.flat();
    return Promise.resolve()
      .then(() => runQuery(text.replace(/\s+/g, " ").trim(), values))
      .then(resolve, reject);
  }
}

export function neon(connectionString: string | undefined) {
  if (!connectionString) throw new Error("No database connection string");
  return (strings: TemplateStringsArray, ...values: unknown[]) =>
    new Query(strings, values);
}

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
