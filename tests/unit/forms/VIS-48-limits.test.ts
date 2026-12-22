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

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function sendContact(values: Record<string, string> = {}) {
  const { sendContactMessage } =
    await import("@/app/(shared)/help/_components/actions");
  const { status } = await sendContactMessage(
    { status: "idle" },
    form({
      name: "Ana Prado",
      email: "ana@example.com",
      topic: "Pets",
      message: "My jar arrived open.",
      [TURNSTILE_FIELD]: ROBOT_CHECK,
      ...values,
    })
  );
  return status;
}

async function sendReport(values: Record<string, string> = {}) {
  const { submitAccessibilityFeedback } =
    await import("@/app/(shared)/legal/accessibility/_components/actions");
  const { status } = await submitAccessibilityFeedback(
    { status: "idle" },
    form({
      name: "Sam Reader",
      email: "sam@example.com",
      description: "The quiz has no focus ring.",
      ...values,
    })
  );
  return status;
}

/** Sends in turn, each from its own address so only the connection adds up. */
async function sendMany(
  send: (values: Record<string, string>) => Promise<string>,
  count: number,
  from = 0
) {
  const statuses = [];
  for (let i = from; i < from + count; i++)
    statuses.push(await send({ email: `person${i}@example.com` }));
  return statuses;
}

const rows = () => [...backend.rows.values()];

describe("VIS-48 honeypot and submission limits", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    backend.reset();
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
    errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("PROVIDERS", "");
    vi.stubEnv("PROVIDERS_LIVE", "forms");
    vi.stubEnv("DATABASE_URL", "postgres://test");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("refuses the sixth contact message in 10 minutes from one connection", async () => {
    expect(await sendMany(sendContact, 6)).toEqual([
      ...Array(5).fill("sent"),
      "limited",
    ]);
    expect(rows()).toHaveLength(5);

    backend.ip = "198.51.100.4";
    expect(await sendContact()).toBe("sent");
  });

  it("counts any 10 minute stretch, and refused attempts do not extend it", async () => {
    await sendMany(sendContact, 1);
    vi.advanceTimersByTime(9 * MINUTE);
    await sendMany(sendContact, 4, 1);
    vi.advanceTimersByTime(MINUTE);
    expect(await sendMany(sendContact, 2, 5)).toEqual(["sent", "limited"]);
    vi.advanceTimersByTime(9 * MINUTE);
    expect(await sendMany(sendContact, 1, 7)).toEqual(["sent"]);
  });

  it("refuses the fourth message of the day from one address on any connection", async () => {
    const statuses = [];
    for (const [i, email] of [
      "ana@example.com",
      "ANA@example.com",
      "Ana@Example.com",
      "ana@example.com",
    ].entries()) {
      backend.ip = `203.0.113.${i}`;
      statuses.push(await sendContact({ email }));
      vi.advanceTimersByTime(HOUR);
    }
    expect(statuses).toEqual(["sent", "sent", "sent", "limited"]);

    vi.advanceTimersByTime(20 * HOUR);
    expect(await sendContact()).toBe("sent");
  });

  it("counts simultaneous messages correctly", async () => {
    const statuses = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        sendContact({ email: `person${i}@example.com` })
      )
    );
    expect(statuses.filter((status) => status === "sent")).toHaveLength(5);
    expect(rows()).toHaveLength(5);
  });

  it("does not let a contact message pass as an accessibility report", async () => {
    expect(await sendContact({ topic: "accessibility" })).toBe("invalid");
    expect(rows()).toEqual([]);
  });

  it("stores a contact message with a filled honeypot as suspicious", async () => {
    const { HONEYPOT_NAME } = await import("@/lib/forms/honeypot");
    expect(await sendContact({ [HONEYPOT_NAME]: "buy now" })).toBe("sent");
    expect(await sendContact({ [HONEYPOT_NAME]: "" })).toBe("sent");
    expect(rows().map((row) => row.suspicious)).toEqual([true, false]);
    expect(JSON.stringify(rows())).not.toContain("buy now");

    // The honeypot does not lift the limit.
    expect(await sendContact({ [HONEYPOT_NAME]: "x" })).toBe("sent");
    expect(await sendContact({ [HONEYPOT_NAME]: "x" })).toBe("limited");
  });

  it("always stores and confirms accessibility reports, marking only the excess", async () => {
    const { HONEYPOT_NAME } = await import("@/lib/forms/honeypot");
    await sendMany(sendContact, 6);
    backend.rows.clear();

    expect(await sendMany(() => sendReport(), 12)).toEqual(
      Array(12).fill("success")
    );
    expect(rows().map((row) => row.suspicious)).toEqual([
      ...Array(10).fill(false),
      true,
      true,
    ]);

    backend.ip = "198.51.100.4";
    expect(await sendReport({ [HONEYPOT_NAME]: "x" })).toBe("success");
    expect(rows().at(-1)).toMatchObject({
      kind: "accessibility",
      suspicious: true,
    });
  });

  it.each([
    ["the counter fails", () => (backend.counterError = new Error("ana@"))],
    ["the hash key is missing", () => vi.stubEnv("CRON_SECRET", undefined)],
    ["the connection address is missing", () => (backend.ip = null)],
  ])("stores the message and logs it when %s", async (_name, arrange) => {
    arrange();
    expect(await sendContact()).toBe("sent");
    expect(await sendReport()).toBe("success");
    expect(rows().map((row) => row.suspicious)).toEqual([false, false]);
    expect(errorLog).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(errorLog.mock.calls)).toContain("[Forms] Counter");
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain("ana@");
  });

  it("still limits by address when the connection address is missing", async () => {
    backend.ip = null;
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push(await sendContact());
    expect(statuses).toEqual(["sent", "sent", "sent", "limited"]);
  });

  it("keeps only keyed hashes of the connection and the address", async () => {
    await sendContact();
    const first = [...backend.counters.keys()];
    expect(first).toHaveLength(2);
    for (const key of first) expect(key).toMatch(/^[0-9a-f]{64}$/);

    backend.counters.clear();
    vi.stubEnv("CRON_SECRET", "another-secret");
    await sendContact();
    for (const key of backend.counters.keys()) expect(first).not.toContain(key);
  });

  it("drops counters within 48 hours, even for an address that keeps writing", async () => {
    const { purgeCounters } = await import("@/lib/forms/store");
    await sendContact();
    const oldKeys = [...backend.counters.keys()];

    vi.advanceTimersByTime(24 * HOUR);
    await sendContact({ email: "other@example.com" });
    await backend.runAfterResponse();
    // The connection key was renewed by the second message; the address key is gone.
    expect(backend.counters.has(oldKeys[1])).toBe(false);

    vi.advanceTimersByTime(24 * HOUR);
    await purgeCounters();
    expect(backend.counters.size).toBe(0);

    await sendContact();
    vi.advanceTimersByTime(24 * HOUR - MINUTE);
    await sendContact();
    vi.advanceTimersByTime(23 * HOUR + MINUTE);
    await purgeCounters();
    expect(backend.counters.size).toBe(0);
  });

  it("does not count or refuse anything while forms are switched off", async () => {
    vi.resetModules();
    vi.stubEnv("PROVIDERS_LIVE", "");
    vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await sendMany(sendContact, 7)).toEqual(Array(7).fill("sent"));
    expect(errorLog).not.toHaveBeenCalled();
    vi.resetModules();
  });
});
