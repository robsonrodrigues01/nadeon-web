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

async function sendContact(
  token: string | File | null = ROBOT_CHECK,
  email = "ana@example.com"
) {
  const { sendContactMessage } =
    await import("@/app/(shared)/help/_components/actions");
  const data = new FormData();
  data.set("name", "Ana Prado");
  data.set("email", email);
  data.set("topic", "Pets");
  data.set("message", "My jar arrived open.");
  if (token !== null) data.set(TURNSTILE_FIELD, token);
  return (await sendContactMessage({ status: "idle" }, data)).status;
}

async function sendReport() {
  const { submitAccessibilityFeedback } =
    await import("@/app/(shared)/legal/accessibility/_components/actions");
  const data = new FormData();
  data.set("name", "Sam Reader");
  data.set("email", "sam@example.com");
  data.set("description", "The quiz has no focus ring.");
  return (await submitAccessibilityFeedback({ status: "idle" }, data)).status;
}

const refusal = (...codes: string[]) =>
  Response.json({ success: false, "error-codes": codes });

describe("VIS-49 robot check on the server", () => {
  let errorLog: ReturnType<typeof vi.spyOn>;
  const logged = () => JSON.stringify(errorLog.mock.calls);

  beforeEach(() => {
    backend.reset();
    vi.stubGlobal("fetch", vi.fn(fakeFetch));
    errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("PROVIDERS", "");
    vi.stubEnv("PROVIDERS_LIVE", "forms");
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.stubEnv("VERCEL_ENV", "production");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("checks every message with Cloudflare and does not store the token", async () => {
    expect(await sendContact()).toBe("sent");
    expect(backend.verified).toHaveLength(1);
    expect(backend.verified[0]).toMatchObject({
      url: "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      body: { secret: "test-turnstile-secret", response: ROBOT_CHECK },
    });
    expect(JSON.stringify([...backend.rows.values()])).not.toContain(
      ROBOT_CHECK
    );
  });

  it.each([
    ["no token", null],
    ["an empty token", ""],
    ["a forged token", "made-up"],
    ["a file as the token", new File(["x"], "x.txt")],
  ])("refuses a message with %s", async (_name, token) => {
    expect(await sendContact(token)).toBe("unverified");
    expect(backend.rows.size).toBe(0);
  });

  it("refuses an oversized token without passing it on", async () => {
    expect(await sendContact("x".repeat(2049))).toBe("unverified");
    expect(backend.verified[0].body.response).toBe("");
  });

  it("does not spend the person's submission limit on refusals", async () => {
    for (let i = 0; i < 6; i++) await sendContact("made-up");
    expect(backend.counters.size).toBe(0);
    expect(await sendContact()).toBe("sent");
  });

  it.each<[string, () => Response | Promise<Response>]>([
    [
      "does not answer",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
    ["fails", () => new Response("down", { status: 503 })],
    ["reports its own error", () => refusal("internal-error")],
    ["answers something else", () => new Response("<html>")],
  ])(
    "accepts the message when Cloudflare %s, still limited",
    async (_name, answer) => {
      backend.siteverify = answer;
      // A full outage also keeps the widget from loading, so there is no token.
      const statuses = [];
      for (let i = 0; i < 6; i++)
        statuses.push(await sendContact(null, `person${i}@example.com`));
      expect(statuses).toEqual([...Array(5).fill("sent"), "limited"]);
      expect(logged()).toContain("[Turnstile]");
      expect(logged()).not.toContain("person0");
    }
  );

  it("stops waiting for Cloudflare", async () => {
    vi.spyOn(AbortSignal, "timeout").mockImplementation(() =>
      AbortSignal.abort()
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        init?.signal?.throwIfAborted();
        return fakeFetch(url, init);
      })
    );
    expect(await sendContact(null)).toBe("sent");
  });

  it.each<[string, () => Response]>([
    ["a used or expired token", () => refusal("timeout-or-duplicate")],
    ["a malformed request", () => refusal("bad-request")],
    [
      "a refusal that also mentions an internal error",
      () => refusal("invalid-input-response", "internal-error"),
    ],
    ["too many checks", () => new Response("slow down", { status: 429 })],
    ["an unexplained failure", () => Response.json({ success: false })],
    ["an answer of the wrong type", () => Response.json({ success: "true" })],
  ])("never treats %s as an outage", async (_name, answer) => {
    backend.siteverify = answer;
    expect(await sendContact("anything")).toBe("unverified");
    expect(backend.rows.size).toBe(0);
  });

  it.each<[string, () => unknown]>([
    ["no secret key", () => vi.stubEnv("TURNSTILE_SECRET_KEY", "")],
    ["no site key", () => vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "")],
    [
      "a wrong secret key",
      () => (backend.siteverify = () => refusal("invalid-input-secret")),
    ],
  ])(
    "reports an error, blames nobody and logs it with %s",
    async (_n, arrange) => {
      arrange();
      expect(await sendContact()).toBe("error");
      expect(backend.rows.size).toBe(0);
      expect(logged()).toContain("[Turnstile]");
      expect(logged()).not.toContain("test-turnstile-secret");
    }
  );

  it("refuses in production a token solved for another form", async () => {
    const answer = (action?: string) => () =>
      Response.json({ success: true, hostname: "example.com", action });
    backend.siteverify = answer("newsletter");
    expect(await sendContact()).toBe("unverified");
    // Cloudflare's public test keys answer without an action.
    backend.siteverify = answer();
    expect(await sendContact()).toBe("unverified");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(await sendContact()).toBe("sent");
  });

  it("needs a fresh token after storage fails", async () => {
    const used = new Set<unknown>();
    backend.siteverify = (token) => {
      if (used.has(token)) return refusal("timeout-or-duplicate");
      used.add(token);
      return Response.json({ success: true, action: "contact" });
    };
    backend.databaseError = new Error("down");
    expect(await sendContact("first")).toBe("error");
    backend.databaseError = null;
    expect(await sendContact("first")).toBe("unverified");
    expect(await sendContact("second")).toBe("sent");
  });

  it("never asks Cloudflare about accessibility reports", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(await sendReport()).toBe("success");
    expect(backend.verified).toEqual([]);
  });

  it("does not call Cloudflare while forms are switched off", async () => {
    vi.resetModules();
    vi.stubEnv("PROVIDERS_LIVE", "");
    vi.spyOn(console, "log").mockImplementation(() => {});
    expect(await sendContact(null)).toBe("sent");
    expect(backend.verified).toEqual([]);
    vi.resetModules();
  });
});
