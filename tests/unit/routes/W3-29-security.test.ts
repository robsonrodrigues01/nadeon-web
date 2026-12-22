import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../next.config";
import DevKitPage from "../../../app/(shared)/dev/kit/page";

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: () => notFoundMock(),
}));

describe("W3-29 production security", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("always returns 404 for dev kit in production despite preview flags", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.CONTEXT = "deploy-preview";
    process.env.DEV_KIT = "1";
    await expect(DevKitPage()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("exports production security headers without unsafe-eval", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    const rules = await nextConfig.headers?.();
    const headers = new Map(
      rules?.[0]?.headers.map(({ key, value }) => [key, value])
    );
    const csp = headers.get("Content-Security-Policy");

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("connect-src 'self' https://*.myshopify.com");
    // Live sign-out is a form whose redirect ends at Shopify's end-session endpoint.
    expect(csp).toContain("form-action 'self' https://shopify.com");
    expect(csp).not.toContain("unsafe-eval");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
  });

  it("includes specific storefront origin in CSP when NEXT_PUBLIC_SHOPIFY_STOREFRONT_DOMAIN is set", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_DOMAIN = "store.myshopify.com";
    const rules = await nextConfig.headers?.();
    const headers = new Map(
      rules?.[0]?.headers.map(({ key, value }) => [key, value])
    );
    const csp = headers.get("Content-Security-Policy");

    expect(csp).toContain("connect-src 'self' https://store.myshopify.com");
  });

  it("opens the CSP for Turnstile only when its site key is set (VIS-49)", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    const directives = async () => {
      const rules = await nextConfig.headers?.();
      const csp = rules?.[0]?.headers.find(
        ({ key }) => key === "Content-Security-Policy"
      );
      return csp!.value.split("; ");
    };
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    const closed = await directives();
    expect(closed.join("; ")).not.toContain("cloudflare");

    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site-key";
    const open = await directives();
    expect(open.filter((directive) => !closed.includes(directive))).toEqual([
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
      "frame-src 'self' https://challenges.cloudflare.com",
    ]);
  });

  it("omits CSP in development so Next HMR remains usable", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV =
      "development";
    const rules = await nextConfig.headers?.();
    expect(
      rules?.[0]?.headers.some(({ key }) => key === "Content-Security-Policy")
    ).toBe(false);
  });
});
