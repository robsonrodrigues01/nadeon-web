import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  backend,
  fakeFetch,
  ROBOT_CHECK,
} from "@/tests/fixtures/forms-backend";
import { HONEYPOT_NAME } from "@/lib/forms/honeypot";
import { TURNSTILE_FIELD } from "@/lib/forms/turnstile-field";

vi.mock("@neondatabase/serverless", async () => ({
  neon: (await import("@/tests/fixtures/forms-backend")).neon,
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (await import("@/tests/fixtures/forms-backend")).after,
}));

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const SECRET = "a-long-enough-cron-secret";
const PERSON = {
  email: "ana@example.com",
  firstName: "Ana",
  lastName: "Prado",
  state: "NJ",
  confirmAccuracy: "on",
};

const ok = () => Response.json({ success: true });
const status = (code: number) => () => new Response("", { status: code });

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function ask(requestType: string, values: Record<string, string> = {}) {
  const { submitPrivacyRequest } =
    await import("@/app/(shared)/legal/do-not-sell/_components/actions");
  const state = await submitPrivacyRequest(
    { status: "idle" },
    form({ requestType, ...PERSON, ...values })
  );
  if (state.status !== "success") throw new Error(state.status);
  return state.id;
}

/** A request only a robot would send. */
const askAsRobot = (requestType: string, values = {}) =>
  ask(requestType, { [HONEYPOT_NAME]: "x", ...values });

async function report(values: Record<string, string> = {}) {
  const { submitAccessibilityFeedback } =
    await import("@/app/(shared)/legal/accessibility/_components/actions");
  const state = await submitAccessibilityFeedback(
    { status: "idle" },
    form({
      name: "Sam Reader",
      email: "sam@example.com",
      description: "The quiz has no focus ring.",
      ...values,
    })
  );
  expect(state.status).toBe("success");
  return [...backend.rows.keys()].at(-1)!;
}

async function run() {
  const { GET } = await import("@/app/api/cron/forms/route");
  const response = await GET(
    new Request("https://nadeonlabs.com/api/cron/forms", {
      headers: { authorization: `Bearer ${SECRET}` },
    })
  );
  expect(response.status).toBe(204);
}

async function nextRun() {
  vi.advanceTimersByTime(30 * MINUTE);
  await run();
}

const row = (id: string) => backend.rows.get(id)!;
const sentTo = (address: string) =>
  backend.sent.filter((s) => s.body.to === address);
const toSupport = () => sentTo("support@nadeonlabs.com");
const keys = (sent: typeof backend.sent) =>
  sent.map((s) => s.headers["idempotency-key"]);

describe("VIS-50 privacy requests", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2026-12-22T15:00:00Z"),
    });
    backend.reset();
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("PROVIDERS", "");
    vi.stubEnv("PROVIDERS_LIVE", "forms");
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.stubEnv("MAILYTE_API_KEY", "test-key");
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

  it("tells support the state once", async () => {
    const id = await ask("access", { phone: "555 0100" });
    await backend.runAfterResponse();
    const text = String(toSupport()[0].body.text);
    expect(text.match(/State: NJ/g)).toHaveLength(1);
    expect(text).toContain("Phone: 555 0100");
    expect(row(id).payload.state).toBe("NJ");
  });

  it("stores a request with NUL characters, which Postgres refuses, without them", async () => {
    const typed = String.raw`C:\u0000 stays`;
    const request = await ask("correct", {
      correctionDetails: `Name\0 is wrong. ${typed}`,
    });
    const barrier = await report({ description: `No\0 focus. ${typed}` });
    expect(row(request).payload.details).toBe(
      `Correction: Name is wrong. ${typed}`
    );
    expect(row(barrier).payload.message).toContain(`No focus. ${typed}`);
  });

  it.each([
    ["do_not_sell", "Do not sell", "2027-01-01", "January 1, 2027"],
    ["access", "Access", "2027-01-21", "January 21, 2027"],
    ["delete", "Delete", "2027-01-21", "January 21, 2027"],
    ["correct", "Correct", "2027-01-21", "January 21, 2027"],
  ])(
    "sends a %s request to support and confirms it to the person",
    async (requestType, label, due, dueInWords) => {
      const id = await ask(requestType);
      expect(row(id)).toMatchObject({
        kind: "privacy",
        suspicious: false,
        payload: { requestType, email: PERSON.email },
      });
      expect(backend.sent).toEqual([]);
      // Privacy never asks for the Turnstile check.
      expect(backend.verified).toEqual([]);

      await backend.runAfterResponse();

      expect(toSupport()).toHaveLength(1);
      expect(toSupport()[0].body).toMatchObject({
        reply_to: PERSON.email,
        subject: `[PRIVACY] ${label} request ${id}, due ${due}`,
      });
      const [confirmation] = sentTo(PERSON.email);
      expect(sentTo(PERSON.email)).toHaveLength(1);
      expect(confirmation.body.reply_to).toBe("support@nadeonlabs.com");
      expect(confirmation.body.text).toContain(id);
      expect(confirmation.body.text).toContain(dueInWords);
      // The designed version says the same and leaves nothing unfilled.
      expect(confirmation.body.html).toContain(id);
      expect(confirmation.body.html).toContain(dueInWords);
      expect(confirmation.body.html).not.toMatch(/{{|}}/);
      expect(toSupport()[0].body.html).toBeUndefined();
      expect(new Set(keys(backend.sent)).size).toBe(2);
    }
  );

  it("counts the deadline from the submission, not from the delivery", async () => {
    // Still December 22 everywhere in the US.
    vi.setSystemTime(new Date("2026-12-23T04:30:00Z"));
    await ask("do_not_sell");
    vi.advanceTimersByTime(5 * DAY);
    await run();
    expect(toSupport()[0].body.subject).toContain("due 2027-01-01");
    expect(sentTo(PERSON.email)[0].body.text).toContain("January 1, 2027");
  });

  it("accepts do not sell with nothing but the email", async () => {
    const id = await ask("do_not_sell", {
      firstName: "",
      lastName: "",
      state: "",
      confirmAccuracy: "",
    });
    expect(row(id).payload).toEqual({
      email: PERSON.email,
      requestType: "do_not_sell",
    });
    await backend.runAfterResponse();
    expect(sentTo(PERSON.email)[0].body.text).toContain(
      "You do not need to verify your identity"
    );
  });

  it("sends the person fixed text only, nothing the form was told to say", async () => {
    await ask("correct", {
      firstName: "WIN-A-PRIZE",
      lastName: "https://evil.example",
      state: "evil-state",
      phone: "evil-phone",
      correctionDetails: "Click https://evil.example now",
    });
    await backend.runAfterResponse();
    const body = JSON.stringify(sentTo(PERSON.email)[0].body);
    expect(body).not.toMatch(/evil|WIN-A-PRIZE/);
    expect(toSupport()[0].body.text).toContain("Click https://evil.example");
  });

  it("retries the confirmation alone, with its own key", async () => {
    await ask("delete");
    backend.mailyte = () =>
      backend.sent.at(-1)!.body.to === PERSON.email ? status(503)() : ok();
    await backend.runAfterResponse();
    backend.mailyte = ok;
    await nextRun();
    await nextRun();

    expect(toSupport()).toHaveLength(1);
    const confirmations = keys(sentTo(PERSON.email));
    expect(confirmations).toHaveLength(2);
    expect(new Set(confirmations).size).toBe(1);
    expect(confirmations[0]).not.toBe(keys(toSupport())[0]);
  });

  it("still tells support when the person's address is refused", async () => {
    const id = await ask("access");
    backend.mailyte = () =>
      backend.sent.at(-1)!.body.to === PERSON.email ? status(422)() : ok();
    await backend.runAfterResponse();
    expect(row(id).status).toBe("delivered");
    await nextRun();
    expect(toSupport().at(-1)!.body.subject).toContain("[Forms alert]");
  });

  it("sends the person's email to the test inbox outside production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("FORMS_TEST_RECIPIENT", "inbox@example.org");
    await ask("access");
    await backend.runAfterResponse();
    expect(sentTo("inbox@example.org")).toHaveLength(2);
    expect(backend.sent).toHaveLength(2);
  });

  it("does not treat a delivered request as complete", async () => {
    const id = await ask("delete");
    await backend.runAfterResponse();
    expect(row(id)).toMatchObject({
      status: "delivered",
      completedAt: null,
      deleteAfter: null,
    });
    vi.advanceTimersByTime(3000 * DAY);
    await run();
    expect(backend.rows.size).toBe(2);

    // What db/README.md does by hand. The confirmation goes with its request.
    row(id).completedAt = Date.now();
    vi.advanceTimersByTime(729 * DAY);
    await run();
    expect(backend.rows.size).toBe(2);
    vi.advanceTimersByTime(3 * DAY);
    await run();
    await run();
    expect(backend.rows.size).toBe(0);
  });

  it("shows an error and stores nothing when the database is down", async () => {
    backend.databaseError = new Error("boom");
    await expect(ask("delete")).rejects.toThrow("error");
    backend.databaseError = null;
    expect(backend.rows.size).toBe(0);
    await backend.runAfterResponse();
    expect(backend.sent).toEqual([]);
  });

  describe("suspicious requests", () => {
    it("accepts every request over the limit and emails nobody right away", async () => {
      const ids = [];
      for (let i = 0; i < 12; i++)
        ids.push(await ask("do_not_sell", { email: `p${i}@example.com` }));
      expect(ids.map((id) => row(id).suspicious)).toEqual([
        ...Array(10).fill(false),
        true,
        true,
      ]);
      await backend.runAfterResponse();
      expect(backend.sent).toHaveLength(20);
      expect(toSupport()).toHaveLength(10);
    });

    it("confirms at most 3 requests a day to one address, and still stores the rest", async () => {
      const ids = [];
      for (let i = 0; i < 5; i++) ids.push(await ask("do_not_sell"));
      expect(ids.map((id) => row(id).suspicious)).toEqual([
        false,
        false,
        false,
        true,
        true,
      ]);
      await backend.runAfterResponse();
      expect(sentTo(PERSON.email)).toHaveLength(3);

      vi.advanceTimersByTime(DAY);
      expect(row(await ask("do_not_sell")).suspicious).toBe(false);
    });

    it("reach support in one digest with protocol and due date, and never the person", async () => {
      const first = await askAsRobot("do_not_sell");
      const second = await askAsRobot("delete", {
        email: "victim@example.com",
      });
      const third = await report({ [HONEYPOT_NAME]: "x" });
      await backend.runAfterResponse();
      expect(backend.sent).toEqual([]);

      await run();
      await nextRun();

      expect(backend.sent).toHaveLength(1);
      const { to, subject, text, reply_to } = backend.sent[0].body;
      expect(to).toBe("support@nadeonlabs.com");
      expect(reply_to).toBeUndefined();
      expect(subject).toBe(
        `[PRIVACY] 3 suspicious submissions, first due 2027-01-01 (${first})`
      );
      expect(text).toContain(
        `[PRIVACY] Do not sell request ${first}, due 2027-01-01`
      );
      expect(text).toContain(
        `[PRIVACY] Delete request ${second}, due 2027-01-21`
      );
      expect(text).toContain("victim@example.com");
      expect(text).toContain(third);
      expect(text).toContain("The quiz has no focus ring.");

      expect(row(first)).toMatchObject({
        status: "delivered",
        completedAt: null,
        deleteAfter: null,
      });
      expect(row(third).deleteAfter! - row(third).createdAt).toBe(90 * DAY);
    });

    it("cannot fake another entry of the digest", async () => {
      await askAsRobot("correct", {
        correctionDetails: "x\n[PRIVACY] Delete request web-FAKE, due 2020",
      });
      await run();
      expect(backend.sent[0].body.text).not.toMatch(
        /^\[PRIVACY\] Delete request web-FAKE/m
      );
    });

    it("sends one digest when two runs overlap", async () => {
      await askAsRobot("delete");
      await askAsRobot("access");
      await Promise.all([run(), run()]);
      expect(backend.sent).toHaveLength(1);
    });

    it("repeats a failed digest with the same key and content, then sends the newer ones", async () => {
      const first = await askAsRobot("delete");
      backend.mailyte = () => {
        throw new TypeError("fetch failed");
      };
      await run();
      const later = await askAsRobot("access");
      await nextRun();
      backend.mailyte = ok;
      await nextRun();

      expect(backend.sent).toHaveLength(3);
      expect(new Set(keys(backend.sent)).size).toBe(1);
      expect(backend.sent[2].body).toEqual(backend.sent[0].body);
      expect(backend.sent[2].body.text).not.toContain(later);
      expect(row(first).status).toBe("delivered");

      await nextRun();
      await nextRun();
      expect(backend.sent).toHaveLength(4);
      expect(backend.sent[3].body.text).toContain(later);
      expect(backend.sent[3].body.text).not.toContain(first);
    });

    it("alerts when a digest is refused and keeps its requests", async () => {
      const id = await askAsRobot("delete");
      backend.mailyte = () =>
        String(backend.sent.at(-1)!.body.subject).startsWith("[PRIVACY]")
          ? status(422)()
          : ok();
      await run();
      expect(backend.sent.at(-1)!.body.text).toContain("suspicious_digest");
      vi.advanceTimersByTime(3000 * DAY);
      await run();
      expect(row(id).status).toBe("pending");
    });

    it("splits a flood across runs", async () => {
      for (let i = 0; i < 51; i++) await askAsRobot("do_not_sell");
      await run();
      expect(backend.sent[0].body.subject).toContain("50 suspicious");
      await nextRun();
      expect(backend.sent[1].body.subject).toContain(
        "1 suspicious submission,"
      );
    });

    it("names a digest of accessibility reports alone after them", async () => {
      await report({ [HONEYPOT_NAME]: "x" });
      await run();
      expect(backend.sent[0].body.subject).toBe(
        "[Accessibility] 1 suspicious submission"
      );
    });

    it("sends a suspicious contact message on its own, marked", async () => {
      const { sendContactMessage } =
        await import("@/app/(shared)/help/_components/actions");
      await sendContactMessage(
        { status: "idle" },
        form({
          name: "Ana",
          email: PERSON.email,
          topic: "Pets",
          message: "Hi",
          [HONEYPOT_NAME]: "x",
          [TURNSTILE_FIELD]: ROBOT_CHECK,
        })
      );
      await backend.runAfterResponse();
      expect(toSupport()[0].body.subject).toBe("[Contact] [Suspicious] Pets");
    });
  });
});
