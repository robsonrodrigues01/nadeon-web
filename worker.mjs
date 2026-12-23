import openNext from "./.open-next/worker.js";

const worker = {
  fetch: openNext.fetch,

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
