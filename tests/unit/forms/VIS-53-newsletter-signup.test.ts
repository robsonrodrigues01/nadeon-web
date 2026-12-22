import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  NEWSLETTER_CONSENT_TEXT,
  type SignupSource,
} from "@/lib/forms/newsletter";
import {
  backend,
  fakeFetch,
  ROBOT_CHECK,
  SHOP,
  shopifyRefusal,
  type FakeRow,
} from "@/tests/fixtures/forms-backend";

vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));
vi.mock("@neondatabase/serverless", async () => ({
  neon: (await import("@/tests/fixtures/forms-backend")).neon,
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (await import("@/tests/fixtures/forms-backend")).after,
}));

const EMAIL = "ana@example.com";
const DAY = 24 * 60 * 60_000;
const SECRET = "a-long-enough-cron-secret";

async function signUp(
  email: unknown = EMAIL,
  source: unknown = "human-footer",
  checks: unknown = { turnstileToken: ROBOT_CHECK }
) {
  const { subscribeNewsletter } =
    await import("@/components/brand/newsletter/actions");
  return subscribeNewsletter(
    source as SignupSource,
    email as string,
    checks as { turnstileToken: string }
  );
}

async function run() {
  const { GET } = await import("@/app/api/cron/forms/route");
  return GET(
    new Request("https://nadeonlabs.com/api/cron/forms", {
      headers: { authorization: `Bearer ${SECRET}` },
    })
  );
}

const isToken = (url: string) => url.endsWith("/oauth/access_token");
/** Every Admin API call fails like this; the token is still granted. */
const failing = (answer: () => Response) => (request: { url: string }) =>
  isToken(request.url) ? undefined : answer();
const status = (code: number) => () =>
  Response.json({ errors: `No: ${EMAIL}` }, { status: code });
const graphqlError = (code?: string) => () =>
  Response.json({
    errors: [{ message: `No: ${EMAIL}`, extensions: code ? { code } : {} }],
  });
/** Only the creation is answered like this, after a lookup that finds nobody. */
const onCreate =
  (answer: () => Response) => (request: { body: Record<string, unknown> }) =>
    String(request.body.query).includes("customerCreate")
      ? answer()
      : undefined;
const existing = (marketingState: string) =>
  backend.customers.set(EMAIL, {
    id: "gid://shopify/Customer/9",
    marketingState,
    tags: ["vip"],
    metafields: {},
  });
const customer = () => backend.customers.get(EMAIL);

const row = () => [...backend.rows.values()][0];
const alerts = () => backend.sent;

describe("VIS-53 newsletter signup", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;
  const logged = () => JSON.stringify(errorLog.mock.calls);

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2027-01-10T12:00:00Z"),
    });
    backend.reset();
    backend.siteverify = (token) =>
      Response.json(
        token === ROBOT_CHECK
          ? { success: true, action: "newsletter" }
          : { success: false, "error-codes": ["invalid-input-response"] }
      );
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
    errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("PROVIDERS", "");
    vi.stubEnv("PROVIDERS_LIVE", "forms");
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.stubEnv("MAILYTE_API_KEY", "test-key");
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test-shop.myshopify.com");
    vi.stubEnv("SHOPIFY_ADMIN_CLIENT_ID", "client-id");
    vi.stubEnv("SHOPIFY_ADMIN_CLIENT_SECRET", "client-secret");
    vi.stubEnv("FORMS_FROM_EMAIL", "forms@nadeonlabs.com");
    vi.stubEnv("FORMS_TEST_RECIPIENT", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CRON_SECRET", SECRET);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("stores before confirming, then creates the customer with consent, source and proof", async () => {
    expect(await signUp()).toEqual({ success: true });
    expect(row()).toMatchObject({
      kind: "newsletter",
      status: "pending",
      payload: { email: EMAIL, source: "human-footer" },
    });
    expect(backend.shopifySent).toEqual([]);

    const signedUpAt = new Date().toISOString();
    vi.setSystemTime(Date.now() + 60_000);
    await backend.runAfterResponse();
    expect(
      backend.shopifySent.every(
        ({ url }) => url === `${SHOP}/api/2026-10/graphql.json`
      )
    ).toBe(true);
    expect(customer()).toMatchObject({
      marketingState: "SUBSCRIBED",
      tags: ["newsletter-human-footer"],
      consent: {
        marketingState: "SUBSCRIBED",
        marketingOptInLevel: "SINGLE_OPT_IN",
        consentUpdatedAt: signedUpAt,
      },
    });
    expect(
      JSON.parse(customer()!.metafields["nadeon.newsletter_consent"])
    ).toEqual({
      text: NEWSLETTER_CONSENT_TEXT,
      source: "human-footer",
      at: signedUpAt,
    });
    expect(row().status).toBe("delivered");
    expect(row().deleteAfter).toBe(row().createdAt + 30 * DAY);
  });

  it("subscribes a customer who never chose, keeping what Shopify already has", async () => {
    existing("NOT_SUBSCRIBED");
    await signUp();
    await backend.runAfterResponse();
    expect(customer()).toMatchObject({
      marketingState: "SUBSCRIBED",
      tags: ["vip", "newsletter-human-footer"],
    });
    expect(customer()!.metafields).toHaveProperty([
      "nadeon.newsletter_consent",
    ]);
    expect(row().status).toBe("delivered");
  });

  it.each(["UNSUBSCRIBED", "SUBSCRIBED", "PENDING", "REDACTED", "INVALID"])(
    "leaves a customer who is %s exactly as they are",
    async (state) => {
      existing(state);
      const before = structuredClone(customer());
      await signUp();
      await backend.runAfterResponse();
      expect(customer()).toEqual(before);
      expect(JSON.stringify(backend.shopifySent)).not.toContain("mutation");
      expect(row().status).toBe("delivered");
    }
  );

  it("answers the same, without waiting for Shopify, whatever Shopify knows about the address", async () => {
    const answers = [];
    for (const state of [
      null,
      "SUBSCRIBED",
      "UNSUBSCRIBED",
      "NOT_SUBSCRIBED",
    ]) {
      backend.rows.clear();
      backend.counters.clear();
      backend.customers.clear();
      backend.shopifySent = [];
      if (state) existing(state);
      answers.push(await signUp());
      expect(backend.shopifySent).toEqual([]);
      await backend.runAfterResponse();
      expect(backend.shopifySent).not.toEqual([]);
    }
    expect(new Set(answers.map((a) => JSON.stringify(a))).size).toBe(1);
  });

  it("asks for a new token only when Shopify stops accepting the last one", async () => {
    const asked = () =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([url]) => isToken(String(url)))
        .map(([, init]) => Object.fromEntries(init!.body as URLSearchParams));
    await signUp();
    await backend.runAfterResponse();
    expect(asked()).toEqual([
      {
        client_id: "client-id",
        client_secret: "client-secret",
        grant_type: "client_credentials",
      },
    ]);
    await signUp("bo@example.com");
    await backend.runAfterResponse();
    expect(asked()).toHaveLength(1);

    backend.shopifyToken = "shpat_rotated";
    await signUp("cy@example.com");
    await backend.runAfterResponse();
    expect(asked()).toHaveLength(2);

    vi.setSystemTime(Date.now() + DAY);
    await signUp("di@example.com");
    await backend.runAfterResponse();
    expect(asked()).toHaveLength(3);
    expect(backend.customers.size).toBe(4);
  });

  it.each([
    ["an outage", failing(status(503))],
    ["a rate limit", failing(status(429))],
    ["throttling", failing(graphqlError("THROTTLED"))],
    ["an internal error", failing(graphqlError("INTERNAL_SERVER_ERROR"))],
    [
      "a network failure",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
    ["an answer it cannot read", failing(() => new Response("<html>"))],
    [
      "two signups at once",
      onCreate(() => shopifyRefusal("Email has already been taken")),
    ],
  ])("tries again after %s", async (_name, answer) => {
    backend.shopify = answer;
    expect((await signUp()).success).toBe(true);
    await backend.runAfterResponse();
    expect(row().status).toBe("pending");
    expect(logged()).not.toContain(EMAIL);

    backend.shopify = () => undefined;
    vi.setSystemTime(Date.now() + 30 * 60_000);
    await run();
    expect(row().status).toBe("delivered");
    expect(customer()!.marketingState).toBe("SUBSCRIBED");
  });

  it("does not repeat a signup that Shopify saved but could not confirm", async () => {
    backend.shopify = onCreate(() => {
      existing("SUBSCRIBED");
      throw new TypeError("fetch failed");
    });
    await signUp();
    await backend.runAfterResponse();
    expect(row().status).toBe("pending");
    vi.setSystemTime(Date.now() + 30 * 60_000);
    await run();
    expect(row().status).toBe("delivered");
    expect(backend.customers.size).toBe(1);
  });

  it.each([
    [
      "the plan or the key does not allow it",
      failing(graphqlError("ACCESS_DENIED")),
      "shopify_access_denied",
    ],
    ["the error has no code", failing(graphqlError()), "shopify_error"],
    ["the token is always refused", failing(status(401)), "shopify_401"],
    [
      "the client secret is wrong",
      (request: { url: string }) =>
        isToken(request.url) ? status(400)() : undefined,
      "shopify_token_400",
    ],
    [
      "Shopify refuses another field",
      onCreate(() => shopifyRefusal(`No: ${EMAIL}`, ["tags"])),
      "shopify_refused",
    ],
  ])("stops and alerts support when %s", async (_name, answer, code) => {
    backend.shopify = answer;
    await signUp();
    await backend.runAfterResponse();
    expect(row()).toMatchObject({ status: "failed", failureCode: code });

    await run();
    await run();
    expect(alerts()).toHaveLength(1);
    const { to, text } = alerts()[0].body;
    expect(to).toBe("support@nadeonlabs.com");
    expect(text).toContain(`${row().id} (newsletter): ${code}`);
    expect(JSON.stringify(alerts()) + logged()).not.toContain(EMAIL);
  });

  it("closes a signup whose address Shopify refuses, without an alert", async () => {
    backend.shopify = onCreate(() => shopifyRefusal("Email is invalid"));
    await signUp();
    await backend.runAfterResponse();
    expect(row().status).toBe("delivered");
    await run();
    expect(alerts()).toEqual([]);
  });

  it.each([
    ["only the key of the newsletter", "SHOPIFY_ADMIN_CLIENT_SECRET", ""],
    ["only Shopify", "", "down"],
  ])(
    "delivers messages, digests and alerts while %s fails",
    async (_name, missing, down) => {
      if (missing) vi.stubEnv(missing, "");
      if (down) backend.shopify = status(503);
      const add = (id: string, kind: string, more: Partial<FakeRow> = {}) =>
        backend.rows.set(id, {
          id,
          kind,
          payload:
            kind === "newsletter"
              ? { email: EMAIL, source: "human-footer" }
              : { name: "Bo", email: EMAIL, topic: "Pets", message: "Hi" },
          suspicious: false,
          status: "pending",
          attempts: 0,
          nextAttemptAt: Date.now(),
          createdAt: Date.now(),
          completedAt: null,
          deleteAfter: null,
          failureCode: null,
          alertedAt: null,
          ...more,
        });
      const statusOf = (id: string) => backend.rows.get(id)!.status;
      // Enough signups, all older, to fill a whole run on their own.
      for (let i = 0; i < 25; i++)
        add(`web-news-${i}`, "newsletter", { nextAttemptAt: Date.now() - 1 });
      add("web-contact", "contact");
      add("web-robot", "accessibility", { suspicious: true });
      add("web-dead", "newsletter", {
        status: "failed",
        failureCode: "shopify_401",
      });
      await run();

      expect(statusOf("web-contact")).toBe("delivered");
      expect(statusOf("web-robot")).toBe("delivered");
      expect(backend.rows.get("web-dead")!.alertedAt).not.toBeNull();
      expect(statusOf("web-news-0")).toBe("pending");
      // The signups themselves stop at the first refusal.
      expect(
        [...backend.rows.values()].filter(({ attempts }) => attempts > 0).length
      ).toBe(3);
    }
  );

  it("signs people up while messages are over their own limit", async () => {
    await signUp();
    backend.rows.set("web-contact", {
      ...row(),
      id: "web-contact",
      kind: "contact",
      payload: { name: "Bo", email: EMAIL, topic: "Pets", message: "Hi" },
      nextAttemptAt: Date.now() - 1,
    });
    backend.mailyte = () =>
      Response.json({}, { status: 429, headers: { "Retry-After": "7200" } });
    await run();
    expect(row().status).toBe("delivered");
    expect(backend.rows.get("web-contact")!.status).toBe("pending");
  });

  it("never subscribes a real address outside production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    await signUp();
    await backend.runAfterResponse();
    expect(backend.shopifySent).toEqual([]);
    expect(row().status).toBe("pending");

    vi.stubEnv("FORMS_TEST_RECIPIENT", "robson@example.net");
    vi.setSystemTime(Date.now() + 30 * 60_000);
    await run();
    expect([...backend.customers.keys()]).toEqual(["robson@example.net"]);
  });

  it.each([
    "SHOPIFY_STORE_DOMAIN",
    "SHOPIFY_ADMIN_CLIENT_ID",
    "SHOPIFY_ADMIN_CLIENT_SECRET",
  ])("refuses clearly, storing nothing, without %s", async (name) => {
    vi.stubEnv(name, "");
    const answer = await signUp();
    expect(answer.success).toBe(false);
    expect(answer.message).toMatch(/could not sign you up/i);
    expect(backend.rows.size).toBe(0);
    expect(logged()).toContain("shopify_not_configured");
  });

  it("shows an error when the signup cannot be stored", async () => {
    backend.databaseError = new Error(`down for ${EMAIL}`);
    expect((await signUp()).success).toBe(false);
    expect(backend.jobs).toEqual([]);
    expect(logged()).not.toContain(EMAIL);
  });

  it("refuses a robot in the honeypot and a failed security check", async () => {
    const trapped = await signUp(EMAIL, "human-footer", {
      honeypot: "Acme",
      turnstileToken: ROBOT_CHECK,
    });
    const unverified = await signUp(EMAIL, "human-footer", {
      turnstileToken: "made-up",
    });
    expect([trapped.success, unverified.success]).toEqual([false, false]);
    expect(unverified.message).toMatch(/security check/i);
    expect(backend.rows.size).toBe(0);
  });

  it("limits signups per connection and per address", async () => {
    const outcomes = [];
    for (let i = 0; i < 6; i++)
      outcomes.push((await signUp(`p${i}@example.com`)).success);
    expect(outcomes).toEqual([true, true, true, true, true, false]);

    backend.counters.clear();
    const same = [];
    for (let i = 0; i < 4; i++) {
      backend.ip = `203.0.113.${i}`;
      same.push(await signUp());
    }
    expect(same.map((a) => a.success)).toEqual([true, true, true, false]);
    expect(same[3].message).toMatch(/too many/i);
  });

  it.each([
    ["the quiz species", EMAIL, "horse-quiz-plan", {}],
    ["a course list", EMAIL, "course-senior-dog-care", {}],
    ["a bad address", "not-an-email", "human-footer", {}],
    ["a forged body", { $: 1 }, ["human-footer"], null],
  ])("refuses %s and stores nothing", async (_name, email, source, checks) => {
    expect((await signUp(email, source, checks)).success).toBe(false);
    expect(backend.rows.size).toBe(0);
  });

  it("does not let another caller of subscribe() reach the list", async () => {
    const { getProviders } = await import("@/lib/providers");
    const { formsProvider } = getProviders();
    await expect(
      formsProvider.subscribe("course-senior-dog-care", EMAIL, true)
    ).rejects.toThrow();
    await expect(
      formsProvider.subscribe("human-footer", EMAIL, false)
    ).rejects.toThrow();
    expect(backend.rows.size).toBe(0);
  });
});
