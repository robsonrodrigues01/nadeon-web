import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SignupSource } from "@/lib/forms/newsletter";
import {
  backend,
  fakeFetch,
  ROBOT_CHECK,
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

// Answers in the shape of Mailyte's OpenAPI file, "Sign someone up from your server".
const accepted = (outcome: string) => () =>
  Response.json(
    { success: true, code: 202, data: { status: "subscribed", outcome } },
    { status: 202 }
  );
const refused =
  (status: number, error_code?: string, retryAfter?: string) => () =>
    Response.json(
      { success: false, code: status, message: `No: ${EMAIL}`, error_code },
      { status, headers: retryAfter ? { "Retry-After": retryAfter } : {} }
    );

const row = () => [...backend.rows.values()][0];
const alerts = () =>
  backend.sent.filter(({ url }) => url.endsWith("/v1/messages"));

describe("VIS-53 newsletter signup", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;
  const logged = () => JSON.stringify(errorLog.mock.calls);

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2027-01-10T12:00:00Z"),
    });
    backend.reset();
    backend.mailyte = accepted("subscribed");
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
    vi.stubEnv("MAILYTE_NEWSLETTER_FORM_ID", "frm_test");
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

  it("stores before confirming, then submits the Mailyte form with consent and source", async () => {
    expect(await signUp()).toEqual({ success: true });
    expect(row()).toMatchObject({
      kind: "newsletter",
      status: "pending",
      payload: { email: EMAIL, source: "human-footer" },
    });
    expect(backend.sent).toEqual([]);

    await backend.runAfterResponse();
    expect(backend.sent).toHaveLength(1);
    expect(backend.sent[0]).toMatchObject({
      url: "https://app.mailyte.com/api/v1/forms/frm_test/submissions",
      headers: {
        authorization: "Bearer test-key",
        "idempotency-key": row().id,
      },
    });
    expect(backend.sent[0].body).toEqual({
      email: EMAIL,
      consent: true,
      campaign: "human-footer",
    });
    expect(row().status).toBe("delivered");
    expect(row().deleteAfter).toBe(row().createdAt + 30 * DAY);
  });

  it("answers the same, without waiting for Mailyte, whatever Mailyte knows about the address", async () => {
    const answers = [];
    for (const outcome of [
      "subscribed",
      "duplicate",
      "pending_confirmation",
      "refused_suppressed",
      "held_limit",
    ]) {
      backend.rows.clear();
      backend.counters.clear();
      backend.sent = [];
      backend.mailyte = accepted(outcome);
      answers.push(await signUp());
      expect(backend.sent).toEqual([]);
      await backend.runAfterResponse();
      expect(backend.sent).toHaveLength(1);
    }
    expect(new Set(answers.map((a) => JSON.stringify(a))).size).toBe(1);
  });

  it.each([
    "duplicate",
    "pending_confirmation",
    "confirmed",
    "refused_suppressed",
    "refused_check",
    "refused_bot",
  ])("has nothing left to do after %s", async (outcome) => {
    backend.mailyte = accepted(outcome);
    await signUp();
    await backend.runAfterResponse();
    expect(row().status).toBe("delivered");
  });

  it("alerts support, without personal data, about a signup held by the plan limit", async () => {
    backend.mailyte = accepted("held_limit");
    await signUp();
    await backend.runAfterResponse();
    expect(row()).toMatchObject({
      status: "failed",
      failureCode: "held_limit",
    });

    backend.mailyte = () => Response.json({ success: true });
    await run();
    await run();
    expect(alerts()).toHaveLength(1);
    const { to, text } = alerts()[0].body;
    expect(to).toBe("support@nadeonlabs.com");
    expect(text).toContain(`${row().id} (newsletter): held_limit`);
    expect(text).toMatch(/release/i);
    expect(JSON.stringify(alerts()) + logged()).not.toContain(EMAIL);
    // Mailyte already has it: sending it again is not the way out.
    expect(
      backend.sent.filter(({ url }) => url.endsWith("/submissions"))
    ).toHaveLength(1);
  });

  it.each([
    ["an outage", refused(503)],
    ["a rate limit", refused(429, "rate_limited")],
    ["a request still in progress", refused(409)],
    [
      "a network failure",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
    ["an answer it cannot read", () => new Response("<html>", { status: 202 })],
  ])("tries again with the same key after %s", async (_name, answer) => {
    backend.mailyte = answer;
    expect((await signUp()).success).toBe(true);
    await backend.runAfterResponse();
    expect(row().status).toBe("pending");

    backend.mailyte = accepted("subscribed");
    vi.setSystemTime(Date.now() + 30 * 60_000);
    await run();
    expect(row().status).toBe("delivered");
    const keys = backend.sent.map((s) => s.headers["idempotency-key"]);
    expect(new Set(keys)).toEqual(new Set([row().id]));
    expect(keys).toHaveLength(2);
  });

  it.each([
    ["the form is a draft", refused(409, "form_not_live"), "form_not_live"],
    ["the form was closed", refused(410, "form_closed"), "mailyte_410"],
    ["the key lacks the scope", refused(403), "mailyte_403"],
    ["the body is refused", refused(422, "validation_failed"), "mailyte_422"],
    ["the outcome is new", accepted("something_new"), "unknown_outcome"],
  ])("stops and alerts when %s", async (_name, answer, code) => {
    backend.mailyte = answer;
    await signUp();
    await backend.runAfterResponse();
    expect(row()).toMatchObject({ status: "failed", failureCode: code });
    expect(logged()).not.toContain(EMAIL);
  });

  it.each(["invalid_email", "undeliverable_email", "disposable_email"])(
    "closes a signup whose address Mailyte refuses (%s), without an alert",
    async (code) => {
      backend.mailyte = refused(422, code);
      await signUp();
      await backend.runAfterResponse();
      expect(row().status).toBe("delivered");
      await run();
      expect(alerts()).toEqual([]);
    }
  );

  it("does not hold back the other forms while only the newsletter fails", async () => {
    await signUp();
    vi.stubEnv("MAILYTE_NEWSLETTER_FORM_ID", "");
    await backend.runAfterResponse();
    vi.setSystemTime(Date.now() + 30 * 60_000);
    backend.rows.set("web-contact", {
      ...row(),
      id: "web-contact",
      kind: "contact",
      payload: { name: "Bo", email: EMAIL, topic: "Pets", message: "Hi" },
      nextAttemptAt: Date.now(),
    });
    await run();
    expect(row().status).toBe("pending");
    expect(backend.rows.get("web-contact")!.status).toBe("delivered");
  });

  describe("while only one side of Mailyte fails", () => {
    const later = 30 * 60_000;
    const isSignup = () => backend.sent.at(-1)!.url.endsWith("/submissions");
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

    it.each([
      ["a form limit", refused(429, "rate_limited", "7200")],
      ["a limit it does not explain", refused(429, undefined, "7200")],
      ["an outage", refused(503)],
    ])(
      "delivers messages, digests and alerts during %s of signups",
      async (_name, answer) => {
        // Enough signups, all older, to fill a whole run on their own.
        for (let i = 0; i < 25; i++)
          add(`web-news-${i}`, "newsletter", { nextAttemptAt: Date.now() - 1 });
        add("web-contact", "contact");
        add("web-robot", "accessibility", { suspicious: true });
        add("web-dead", "newsletter", {
          status: "failed",
          failureCode: "held_limit",
        });
        backend.mailyte = () =>
          isSignup() ? answer() : Response.json({ success: true });
        await run();

        expect(statusOf("web-contact")).toBe("delivered");
        expect(statusOf("web-robot")).toBe("delivered");
        expect(backend.rows.get("web-dead")!.alertedAt).not.toBeNull();
        expect(statusOf("web-news-0")).toBe("pending");
        // The signups themselves stop at the first refusal.
        expect(
          backend.sent.filter(({ url }) => url.endsWith("/submissions"))
        ).toHaveLength(1);
      }
    );

    it("holds every signup for as long as the form asks", async () => {
      add("web-news-1", "newsletter");
      add("web-news-2", "newsletter");
      backend.mailyte = refused(429, "rate_limited", "7200");
      await run();
      vi.setSystemTime(Date.now() + 2 * later);
      await run();
      expect(backend.sent).toHaveLength(1);

      backend.mailyte = accepted("subscribed");
      vi.setSystemTime(Date.now() + 2 * later);
      await run();
      expect(statusOf("web-news-1")).toBe("delivered");
      expect(statusOf("web-news-2")).toBe("delivered");
    });

    it("signs people up while messages are over their own limit, and holds the alert", async () => {
      add("web-contact", "contact", { nextAttemptAt: Date.now() - 1 });
      add("web-dead", "newsletter", {
        status: "failed",
        failureCode: "held_limit",
      });
      add("web-news", "newsletter");
      backend.mailyte = () =>
        isSignup()
          ? accepted("subscribed")()
          : refused(429, undefined, "7200")();
      await run();
      expect(statusOf("web-news")).toBe("delivered");
      expect(statusOf("web-contact")).toBe("pending");
      expect(alerts()).toHaveLength(1);

      vi.setSystemTime(Date.now() + later);
      await run();
      expect(alerts()).toHaveLength(1);
    });
  });

  it("never subscribes a real address outside production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    await signUp();
    await backend.runAfterResponse();
    expect(backend.sent).toEqual([]);
    expect(row().status).toBe("pending");

    vi.stubEnv("FORMS_TEST_RECIPIENT", "robson@example.net");
    vi.setSystemTime(Date.now() + 30 * 60_000);
    await run();
    expect(backend.sent.map(({ body }) => body.email)).toEqual([
      "robson@example.net",
    ]);
  });

  it("refuses clearly, storing nothing, while the form id is missing", async () => {
    vi.stubEnv("MAILYTE_NEWSLETTER_FORM_ID", "");
    const answer = await signUp();
    expect(answer.success).toBe(false);
    expect(answer.message).toMatch(/could not sign you up/i);
    expect(backend.rows.size).toBe(0);
    expect(logged()).toContain("missing_form_id");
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
