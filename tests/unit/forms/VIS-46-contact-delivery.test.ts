import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TURNSTILE_FIELD } from "@/lib/forms/turnstile-field";
import {
  backend,
  fakeFetch,
  ROBOT_CHECK,
} from "@/tests/fixtures/forms-backend";

vi.mock("@neondatabase/serverless", async () => ({
  neon: (await import("@/tests/fixtures/forms-backend")).neon,
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (await import("@/tests/fixtures/forms-backend")).after,
}));

const CONTACT = {
  name: "Ana Prado",
  email: "ana@example.com",
  topic: "Orders & Shipping",
  message: "My jar arrived open.",
  orderNumber: "NL-100234",
};
const REPORT = {
  name: "Sam Reader",
  email: "sam@example.com",
  description: "The quiz has no focus ring.",
  pageOrFeature: "/human/quiz",
};

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function sendContact(values: Record<string, string> = CONTACT) {
  const { sendContactMessage } =
    await import("@/app/(shared)/help/_components/actions");
  return sendContactMessage(
    { status: "idle" },
    form({ [TURNSTILE_FIELD]: ROBOT_CHECK, ...values })
  );
}

async function sendReport() {
  const { submitAccessibilityFeedback } =
    await import("@/app/(shared)/legal/accessibility/_components/actions");
  return submitAccessibilityFeedback({ status: "idle" }, form(REPORT));
}

const onlyRow = () => {
  expect(backend.rows.size).toBe(1);
  return [...backend.rows.values()][0];
};

describe("VIS-46 contact and accessibility delivery", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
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
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("stores the message before confirming and delivers it after the response", async () => {
    expect(await sendContact()).toEqual({ status: "sent" });

    expect(onlyRow()).toMatchObject({
      kind: "contact",
      payload: CONTACT,
      status: "pending",
    });
    expect(backend.sent).toEqual([]);

    await backend.runAfterResponse();

    expect(onlyRow().status).toBe("delivered");
    expect(backend.sent).toHaveLength(1);
    const { url, headers, body } = backend.sent[0];
    expect(url).toBe("https://app.mailyte.com/api/v1/messages");
    expect(headers.authorization).toBe("Bearer test-key");
    expect(body).toMatchObject({
      to: "support@nadeonlabs.com",
      from: "forms@nadeonlabs.com",
      reply_to: "ana@example.com",
      subject: "[Contact] Orders & Shipping",
    });
    for (const value of Object.values(CONTACT))
      expect(body.text).toContain(value);
  });

  it("marks accessibility reports in the subject and replies to the reporter", async () => {
    expect(await sendReport()).toEqual({ status: "success" });
    expect(onlyRow().kind).toBe("accessibility");

    await backend.runAfterResponse();

    expect(backend.sent[0].body).toMatchObject({
      to: "support@nadeonlabs.com",
      reply_to: "sam@example.com",
      subject: "[Accessibility] Barrier report",
    });
    expect(backend.sent[0].body.text).toContain("The quiz has no focus ring.");
  });

  it.each([
    ["the database is down", () => (backend.databaseError = new Error("boom"))],
    ["there is no database", () => vi.stubEnv("DATABASE_URL", undefined)],
  ])("reports an error and sends nothing when %s", async (_name, arrange) => {
    arrange();
    expect(await sendContact()).toEqual({ status: "error" });
    expect((await sendReport()).status).toBe("error");
    await backend.runAfterResponse();
    expect(backend.sent).toEqual([]);
  });

  it("stays confirmed and pending while Mailyte is down, then retries with the same key", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    backend.mailyte = () => {
      throw new TypeError("fetch failed");
    };
    expect(await sendContact()).toEqual({ status: "sent" });
    await backend.runAfterResponse();
    expect(onlyRow()).toMatchObject({ status: "pending", deleteAfter: null });

    const { deliver } = await import("@/lib/forms/deliver");
    vi.advanceTimersByTime(10 * 60_000);
    backend.mailyte = () => new Response("down", { status: 503 });
    await deliver(onlyRow().id);
    expect(onlyRow().status).toBe("pending");

    vi.advanceTimersByTime(10 * 60_000);
    backend.mailyte = () => Response.json({ success: true });
    await deliver(onlyRow().id);
    expect(onlyRow().status).toBe("delivered");

    const keys = backend.sent.map((s) => s.headers["idempotency-key"]);
    expect(keys).toEqual(Array(3).fill(onlyRow().id));
    // Pattern copied from the Mailyte OpenAPI file.
    expect(keys[0]).toMatch(
      /^[a-z][a-z0-9]{0,19}-[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/
    );
  });

  it("sends one message when two deliveries overlap", async () => {
    await sendContact();
    const { deliver } = await import("@/lib/forms/deliver");
    await Promise.all([deliver(onlyRow().id), deliver(onlyRow().id)]);
    expect(backend.sent).toHaveLength(1);
  });

  it("expires delivered messages 90 days after they were sent", async () => {
    await sendContact();
    await backend.runAfterResponse();
    const row = onlyRow();
    expect(row.deleteAfter! - row.createdAt).toBe(7_776_000_000);
  });

  it.each(["preview", "development", undefined])(
    "sends only to the test inbox when VERCEL_ENV is %s",
    async (env) => {
      vi.stubEnv("VERCEL_ENV", env);
      vi.stubEnv("FORMS_TEST_RECIPIENT", "inbox@example.org");
      await sendContact();
      await backend.runAfterResponse();
      expect(backend.sent.map((s) => s.body.to)).toEqual(["inbox@example.org"]);
      expect(backend.sent[0].body.reply_to).toBe("ana@example.com");
    }
  );

  it("sends nothing outside production without a test inbox", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(await sendContact()).toEqual({ status: "sent" });
    await backend.runAfterResponse();
    expect(backend.sent).toEqual([]);
    expect(onlyRow().status).toBe("pending");
  });

  it("keeps personal data out of the error log", async () => {
    const leak = `${Object.values(CONTACT).join(" ")} ${Object.values(REPORT).join(" ")}`;
    backend.mailyte = () => new Response(leak, { status: 422 });
    await sendContact();
    await sendReport();
    await backend.runAfterResponse();
    backend.mailyte = () => {
      throw new Error(leak);
    };
    await sendContact();
    await backend.runAfterResponse();
    backend.databaseError = new Error(leak);
    await sendContact();
    await sendReport();

    // The last two also log that the counter failed.
    expect(errorLog).toHaveBeenCalledTimes(7);
    const logged = errorLog.mock.calls
      .flat()
      .map((part: unknown) =>
        part instanceof Error ? `${part.stack}` : JSON.stringify(part)
      )
      .join("\n");
    for (const value of [...Object.values(CONTACT), ...Object.values(REPORT)])
      expect(logged).not.toContain(value);
  });
});
