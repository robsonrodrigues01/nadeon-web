import openNext from "./.open-next/worker.js";

// Node names itself in every request it sends and a Worker does not. Shopify
// answers 403 to a request without a name, which breaks the sign-in.
const send = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const headers = new Headers(init?.headers ?? input.headers);
  if (!headers.has("user-agent")) headers.set("user-agent", "nadeon-web");
  return send(input, { ...init, headers });
};

const worker = {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "nadeonlabs.com") {
      url.hostname = "www.nadeonlabs.com";
      return Response.redirect(url, 308);
    }
    return openNext.fetch(request, env, ctx);
  },

  /** Runs the forms queue; the schedule is in wrangler.jsonc. */
  async scheduled(_controller, env, ctx) {
    const response = await openNext.fetch(
      new Request("https://www.nadeonlabs.com/api/cron/forms", {
        headers: { authorization: `Bearer ${env.CRON_SECRET}` },
      }),
      env,
      ctx
    );
    // Marks the run as failed in the Cloudflare dashboard.
    if (!response.ok) throw new Error(`Forms queue: ${response.status}`);
  },
};

export default worker;
