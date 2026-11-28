/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

const TEST_SHOP_ID = "999999999";
const liveMode = vi.hoisted(() => ({ live: true }));

vi.mock("@/lib/providers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/providers")>();
  const { default: apiDiscovery } =
    await import("../../fixtures/shopify/customer-api-discovery.json");
  const { default: token } =
    await import("../../fixtures/shopify/customer-token.json");
  const { default: subscriptions } =
    await import("../../fixtures/shopify/customer-subscriptions.json");
  const { SESSION_COOKIE_NAMES } = await import("@/lib/providers/live/account");
  const { LiveSubscriptionProvider } =
    await import("@/lib/providers/live/subscription");
  const { mockAccountProvider } = await import("@/lib/providers/mock/account");

  const respond = (data: unknown) =>
    ({
      ok: true,
      status: 200,
      json: async () => data,
      text: async () => JSON.stringify(data),
    }) as unknown as Response;
  const fetchImpl = async (url: string | URL | Request) => {
    const u = String(url);
    if (u.endsWith("/.well-known/customer-account-api")) {
      return respond(apiDiscovery);
    }
    if (u === apiDiscovery.graphql_api) return respond(subscriptions);
    return { ok: false, status: 404, json: async () => ({}) } as Response;
  };
  const cookieValues: Record<string, string> = {
    [SESSION_COOKIE_NAMES.accessToken]: token.access_token,
    [SESSION_COOKIE_NAMES.expiresAt]: new Date(
      Date.now() + 1800_000
    ).toISOString(),
    [SESSION_COOKIE_NAMES.customerId]: "gid://shopify/Customer/999000111",
  };

  return {
    ...actual,
    getLiveProviderKeys: () =>
      liveMode.live ? new Set(["subscription"]) : new Set<string>(),
    accountProvider: mockAccountProvider,
    subscriptionProvider: new LiveSubscriptionProvider({
      shopId: "999999999",
      clientId: "TEST-client-id",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      cookies: {
        get: (name: string) =>
          name in cookieValues ? { value: cookieValues[name] } : undefined,
        set: () => undefined,
      },
    }),
  };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
}));

import SubscriptionsPage from "@/app/(account)/account/subscriptions/page";

describe("W4-38 /account/subscriptions with the live provider", () => {
  beforeEach(() => {
    vi.stubEnv("SHOPIFY_SHOP_ID", TEST_SHOP_ID);
    vi.stubEnv("SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID", "TEST-client-id");
    liveMode.live = true;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it("lists the live subscriptions and links unsupported actions to Shopify", async () => {
    render(await SubscriptionsPage());

    const cards = screen.getAllByRole("article");
    // Contract 1003 is cancelled and not listed; 1005 has no known interval.
    expect(cards).toHaveLength(3);
    expect(
      within(cards[0]).getByRole("heading", {
        level: 2,
        name: "TEST Biohack - 1 Jar + TEST Powerhouse",
      })
    ).toBeTruthy();

    for (const card of cards) {
      expect(
        within(card)
          .getByRole("link", { name: "Manage on Shopify" })
          .getAttribute("href")
      ).toBe(`https://shopify.com/${TEST_SHOP_ID}/account`);
      expect(
        within(card).queryByRole("button", { name: "Change date" })
      ).toBeNull();
    }
    expect(
      within(cards[0]).getByRole("button", { name: "Pause" })
    ).toBeTruthy();
    expect(
      within(cards[1]).getByRole("button", { name: "Resume" })
    ).toBeTruthy();
  });
});
