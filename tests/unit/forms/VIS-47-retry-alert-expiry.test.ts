import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TURNSTILE_FIELD } from "@/lib/forms/turnstile-field";
import {
  backend,
  fakeFetch,
  ROBOT_CHECK,
  type FakeRow,
} from "@/tests/fixtures/forms-backend";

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
const CONTACT = {
  name: "Ana Prado",
  email: "ana@example.com",
  topic: "Orders & Shipping",
  message: "My jar arrived open.",
};

const ok = () => Response.json({ success: true });
const refuse = (status: number, retryAfter?: string) => () =>
  new Response(JSON.stringify(CONTACT), {
    status,
    headers: retryAfter ? { "Retry-After": retryAfter } : {},
  });

async function sendContact() {
  const { sendContactMessage } =
    await import("@/app/(shared)/help/_components/actions");
  const data = new FormData();
  for (const [key, value] of Object.entries(CONTACT)) data.set(key, value);
  data.set(TURNSTILE_FIELD, ROBOT_CHECK);
  expect(await sendContactMessage({ status: "idle" }, data)).toEqual({
    status: "sent",
  });
  return [...backend.rows.values()].at(-1)!;
}

async function run(authorization: string | null = `Bearer ${SECRET}`) {
  const { GET } = await import("@/app/api/cron/forms/route");
  return GET(
    new Request("https://nadeonlabs.com/api/cron/forms", {
      headers: authorization ? { authorization } : {},
    })
  );
}

function seed(row: Partial<FakeRow> & Pick<FakeRow, "id" | "kind">) {
  const now = Date.now();
  backend.rows.set(row.id, {
    payload: {},
    suspicious: false,
    status: "delivered",
    attempts: 1,
    nextAttemptAt: now,
    createdAt: now,
    completedAt: null,
    deleteAfter: null,
    failureCode: null,
    alertedAt: null,
    ...row,
  });
}

const subjects = () => backend.sent.map((s) => s.body.subject);
const isAlert = (s: { body: Record<string, unknown> }) =>
  String(s.body.subject).startsWith("[Forms alert]");

describe("VIS-47 scheduled forms run", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2027-01-10T12:00:00Z"),
    });
    backend.reset();
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
    errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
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

  describe("access", () => {
    it.each([
      ["no header", null],
      ["a wrong secret", "Bearer another-long-cron-secret!"],
      ["the bare secret", SECRET],
    ])("refuses a call with %s and touches nothing", async (_name, header) => {
      await sendContact();
      expect((await run(header)).status).toBe(401);
      expect(backend.sent).toEqual([]);
    });

    it("refuses every call while CRON_SECRET is missing", async () => {
      vi.stubEnv("CRON_SECRET", undefined);
      expect((await run("Bearer undefined")).status).toBe(401);
      expect((await run("Bearer ")).status).toBe(401);
      expect((await run(null)).status).toBe(401);
    });
  });

  describe("before the forms are switched on", () => {
    it.each([
      [
        "forms are off and nothing is set",
        { PROVIDERS_LIVE: "", CRON_SECRET: undefined, DATABASE_URL: undefined },
      ],
      ["there is no database", { DATABASE_URL: undefined }],
    ])("does nothing, quietly, when %s", async (_name, env) => {
      for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
      backend.databaseError = new Error("must not be reached");
      const authorized = "CRON_SECRET" in env ? null : undefined;
      expect((await run(authorized)).status).toBe(204);
      expect(errorLog).not.toHaveBeenCalled();
    });

    /** What Postgres answers when a table does not exist. */
    const noTables = () =>
      Object.assign(new Error("relation does not exist"), { code: "42P01" });

    it("stays quiet when forms are off and the tables do not exist yet", async () => {
      vi.stubEnv("PROVIDERS_LIVE", "");
      backend.databaseError = noTables();
      expect((await run()).status).toBe(204);
      expect(errorLog).not.toHaveBeenCalled();
    });

    it("reports missing tables when forms are on", async () => {
      backend.databaseError = noTables();
      expect((await run()).status).toBe(500);
      expect(errorLog).toHaveBeenCalledTimes(1);
    });

    it("reports any other database failure when forms are off", async () => {
      vi.stubEnv("PROVIDERS_LIVE", "");
      backend.databaseError = new Error("down");
      expect((await run()).status).toBe(500);
    });

    it.each([
      ["MAILYTE_API_KEY", {}],
      ["FORMS_FROM_EMAIL", {}],
      ["FORMS_TEST_RECIPIENT", { VERCEL_ENV: "preview" }],
    ])(
      "keeps the queue untouched and still expires data without %s",
      async (name, env) => {
        const pending = await sendContact();
        seed({ id: "old", kind: "contact", deleteAfter: Date.now() - 1 });
        vi.stubEnv(name, undefined);
        for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);

        expect((await run()).status).toBe(204);

        expect(pending).toMatchObject({ status: "pending", attempts: 0 });
        expect(backend.rows.has("old")).toBe(false);
        expect(backend.sent).toEqual([]);
        expect(errorLog).not.toHaveBeenCalled();
      }
    );
  });

  describe("after the forms are switched off", () => {
    it("still delivers what was accepted and expires data", async () => {
      const row = await sendContact();
      seed({ id: "old", kind: "contact", deleteAfter: Date.now() - 1 });
      vi.stubEnv("PROVIDERS_LIVE", "");
      expect((await run()).status).toBe(204);
      expect(row.status).toBe("delivered");
      expect(backend.rows.has("old")).toBe(false);
    });

    it("still asks for the secret", async () => {
      vi.stubEnv("PROVIDERS_LIVE", "");
      expect((await run(null)).status).toBe(401);
    });
  });

  describe("retry", () => {
    it("delivers on the next run what failed the first time, once", async () => {
      const row = await sendContact();
      backend.mailyte = () => {
        throw new TypeError("fetch failed");
      };
      await backend.runAfterResponse();
      expect(row.status).toBe("pending");

      backend.mailyte = ok;
      vi.advanceTimersByTime(30 * MINUTE);
      expect((await run()).status).toBe(204);
      expect(row.status).toBe("delivered");

      vi.advanceTimersByTime(30 * MINUTE);
      await run();
      expect(backend.sent.map((s) => s.headers["idempotency-key"])).toEqual([
        row.id,
        row.id,
      ]);
    });

    it("sends one message when two runs and the first delivery overlap", async () => {
      await sendContact();
      await Promise.all([run(), run(), backend.runAfterResponse()]);
      expect(backend.sent).toHaveLength(1);
    });

    it.each([408, 409, 429, 500, 503])(
      "keeps a message in the queue after a %i",
      async (status) => {
        const row = await sendContact();
        backend.mailyte = refuse(status);
        await run();
        expect(row.status).toBe("pending");
        expect(subjects()).toEqual(["[Contact] Orders & Shipping"]);
      }
    );

    it("holds the whole queue for as long as Mailyte asks", async () => {
      await sendContact();
      await sendContact();
      backend.mailyte = refuse(429, String(2 * 60 * 60));
      await run();
      expect(backend.sent).toHaveLength(1);

      backend.mailyte = ok;
      vi.advanceTimersByTime(119 * MINUTE);
      await run();
      expect(backend.sent).toHaveLength(1);

      vi.advanceTimersByTime(MINUTE);
      await run();
      expect(backend.sent).toHaveLength(3);
      expect([...backend.rows.values()].map((r) => r.status)).toEqual([
        "delivered",
        "delivered",
      ]);
    });

    it("does not let one message that keeps failing block the others", async () => {
      const stuck = await sendContact();
      vi.advanceTimersByTime(MINUTE);
      const other = await sendContact();
      backend.mailyte = () =>
        backend.sent.at(-1)!.headers["idempotency-key"] === stuck.id
          ? new Response("", { status: 500 })
          : ok();
      await run();
      vi.advanceTimersByTime(30 * MINUTE);
      await run();
      expect(other.status).toBe("delivered");
      expect(stuck.status).toBe("pending");
    });
  });

  describe("definitive failure", () => {
    /** Mailyte refuses the message itself but accepts everything else. */
    const refuseMessages = (status: number) => {
      backend.mailyte = () =>
        isAlert(backend.sent.at(-1)!) ? ok() : refuse(status)();
    };

    it.each([400, 401, 403, 404, 422])(
      "stops after a %i, logs it and alerts support once",
      async (status) => {
        const row = await sendContact();
        refuseMessages(status);
        await backend.runAfterResponse();
        expect(row.status).toBe("failed");
        expect(errorLog).toHaveBeenCalledTimes(1);

        await run();
        vi.advanceTimersByTime(30 * MINUTE);
        await run();

        expect(subjects()).toEqual([
          "[Contact] Orders & Shipping",
          "[Forms alert] 1 submission not delivered",
        ]);
        const { to, text } = backend.sent[1].body;
        expect(to).toBe("support@nadeonlabs.com");
        expect(text).toContain(row.id);
        expect(text).toContain(`mailyte_${status}`);
      }
    );

    it("puts every failure of the run in one alert, without personal data", async () => {
      const first = await sendContact();
      const second = await sendContact();
      refuseMessages(422);
      await run();

      const alerts = backend.sent.filter(isAlert);
      expect(alerts).toHaveLength(1);
      expect(alerts[0].body.subject).toBe(
        "[Forms alert] 2 submissions not delivered"
      );
      expect(alerts[0].body.text).toContain(first.id);
      expect(alerts[0].body.text).toContain(second.id);
      const visible = JSON.stringify([alerts, errorLog.mock.calls]);
      for (const value of Object.values(CONTACT))
        expect(visible).not.toContain(value);
    });

    it("alerts once when two runs overlap", async () => {
      await sendContact();
      refuseMessages(422);
      await backend.runAfterResponse();
      await Promise.all([run(), run()]);
      expect(backend.sent.filter(isAlert)).toHaveLength(1);
    });

    it("tries the alert again on a later run when it could not be sent", async () => {
      await sendContact();
      backend.mailyte = refuse(401);
      await run();
      expect(backend.sent.filter(isAlert)).toHaveLength(1);

      backend.mailyte = ok;
      vi.advanceTimersByTime(30 * MINUTE);
      await run();
      vi.advanceTimersByTime(30 * MINUTE);
      await run();
      expect(backend.sent.filter(isAlert)).toHaveLength(2);
    });
  });

  describe("expiry", () => {
    const survives = async (id: string) => {
      await run();
      return backend.rows.has(id);
    };

    it("deletes a delivered contact message after 90 days", async () => {
      const { id } = await sendContact();
      await backend.runAfterResponse();
      vi.advanceTimersByTime(90 * DAY - 1);
      expect(await survives(id)).toBe(true);
      vi.advanceTimersByTime(1);
      expect(await survives(id)).toBe(false);
    });

    it("deletes a delivered newsletter signup after 30 days", async () => {
      const { markDelivered } = await import("@/lib/forms/store");
      seed({ id: "news", kind: "newsletter", status: "pending" });
      await markDelivered({ id: "news", kind: "newsletter" });
      vi.advanceTimersByTime(30 * DAY - 1);
      expect(await survives("news")).toBe(true);
      vi.advanceTimersByTime(1);
      expect(await survives("news")).toBe(false);
    });

    it("never expires a failed message", async () => {
      const { id } = await sendContact();
      backend.mailyte = refuse(422);
      await backend.runAfterResponse();
      backend.mailyte = ok;
      vi.advanceTimersByTime(3000 * DAY);
      expect(await survives(id)).toBe(true);
    });

    it("keeps a delivered privacy request until 24 months after it is marked complete", async () => {
      const { markDelivered } = await import("@/lib/forms/store");
      seed({ id: "privacy", kind: "privacy", status: "pending" });
      await markDelivered({ id: "privacy", kind: "privacy" });
      vi.advanceTimersByTime(3000 * DAY);
      expect(await survives("privacy")).toBe(true);

      vi.setSystemTime(new Date("2030-03-15T10:00:00Z"));
      backend.rows.get("privacy")!.completedAt = Date.now();
      vi.setSystemTime(new Date("2032-03-15T09:59:59Z"));
      expect(await survives("privacy")).toBe(true);
      vi.setSystemTime(new Date("2032-03-15T10:00:00Z"));
      expect(await survives("privacy")).toBe(false);
    });
  });

  describe("counters", () => {
    it("deletes finished counters, even without new submissions", async () => {
      await sendContact();
      expect(backend.counters.size).toBeGreaterThan(0);
      vi.advanceTimersByTime(DAY);
      expect((await run()).status).toBe(204);
      expect(backend.counters.size).toBe(0);
    });

    it("still delivers when the counters cannot be purged", async () => {
      seed({
        id: "waiting",
        kind: "contact",
        status: "pending",
        payload: CONTACT,
      });
      backend.counterError = new Error("counter down");
      expect((await run()).status).toBe(204);
      expect(backend.rows.get("waiting")!.status).toBe("delivered");
    });
  });

  it("reports a database failure without leaking its message", async () => {
    backend.databaseError = new Error(CONTACT.email);
    expect((await run()).status).toBe(500);
    expect(errorLog).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain(CONTACT.email);
  });
});
