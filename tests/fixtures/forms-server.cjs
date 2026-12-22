/**
 * Preloaded with NODE_OPTIONS into the `next start` that forms-delivery.spec.ts
 * runs, so the real actions and the real provider run with no outside network.
 * An address containing "database-down" makes storing fail.
 */
const realFetch = globalThis.fetch;
const counters = new Map();

const rows = (names, values) =>
  Response.json({
    command: "",
    rowCount: values.length,
    rowAsArray: true,
    fields: names.map((name) => ({ name, dataTypeID: 25 })),
    rows: values,
  });

/** Neon's HTTP endpoint, for the queries in lib/forms/store.ts. */
function database({ query, params }) {
  if (query.includes("insert into form_submissions"))
    return params[0].includes("database-down")
      ? Response.json({ message: "down" }, { status: 503 })
      : rows([], []);
  if (query.includes("insert into form_rate_limits")) {
    const [key] = params;
    const hits = counters.get(key) ?? 0;
    if (hits >= Number(params.at(-1))) return rows(["key"], []);
    counters.set(key, hits + 1);
    return rows(["key"], [[key]]);
  }
  // Nothing is ever due, so nothing is sent.
  return rows([], []);
}

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "localhost") return realFetch(input, init);
  if (url.pathname === "/sql") return database(JSON.parse(init.body));
  // The page is built without the widget, so there is never a token to accept:
  // Cloudflare is down here, and the counter alone protects the form.
  if (url.hostname === "challenges.cloudflare.com")
    return new Response("", { status: 503 });
  throw new Error(`Unexpected request to ${url.hostname}`);
};
