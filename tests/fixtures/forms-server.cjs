/**
 * Preloaded with NODE_OPTIONS into the `next start` that forms-delivery.spec.ts
 * runs, so the real actions and the real provider run with no outside network.
 * An address containing "database-down" makes storing fail.
 */
const realFetch = globalThis.fetch;
const counters = new Map();

/** Stands in for D1, for the queries in lib/forms/store.ts. */
const prepare = (sql, params = []) => ({
  sql,
  params,
  bind: (...values) => prepare(sql, values),
  // Nothing is ever due, so nothing is sent.
  all: async () => ({ results: [] }),
  run: async () => ({ results: [] }),
  async first() {
    if (!sql.includes("insert into form_rate_limits")) return null;
    const [key] = params;
    const hits = counters.get(key) ?? 0;
    if (hits >= params.at(-1)) return null;
    counters.set(key, hits + 1);
    return { key };
  },
});

// Where the Worker leaves its bindings for getCloudflareContext().
globalThis[Symbol.for("__cloudflare-context__")] = {
  env: {
    FORMS_DB: {
      prepare,
      async batch(statements) {
        if (JSON.stringify(statements).includes("database-down"))
          throw new Error("down");
        return statements.map(() => ({ results: [] }));
      },
    },
  },
};

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "localhost") return realFetch(input, init);
  // The page is built without the widget, so there is never a token to accept:
  // Cloudflare is down here, and the counter alone protects the form.
  if (url.hostname === "challenges.cloudflare.com")
    return new Response("", { status: 503 });
  throw new Error(`Unexpected request to ${url.hostname}`);
};
