/** @vitest-environment jsdom */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import apiDiscoveryFixture from "../../fixtures/shopify/customer-api-discovery.json";
import tokenFixture from "../../fixtures/shopify/customer-token.json";
import subscriptionsFixture from "../../fixtures/shopify/customer-subscriptions.json";
import subscriptionDetailFixture from "../../fixtures/shopify/customer-subscriptions-detail.json";
import subscriptionsEmptyFixture from "../../fixtures/shopify/customer-subscriptions-empty.json";
import subscriptionsSparseFixture from "../../fixtures/shopify/customer-subscriptions-sparse.json";
import userErrorsFixture from "../../fixtures/shopify/customer-subscriptions-user-errors.json";

import { SubscriptionSchema } from "@/lib/contracts/subscription";
import {
  SESSION_COOKIE_NAMES,
  type CookieStoreAdapter,
} from "@/lib/providers/live/account";
import {
  LiveSubscriptionProvider,
  getShopifyAccountUrl,
  getSubscriptionManageUrl,
  mapSubscriptionStatus,
  normalizeSubscriptionId,
  policyToDays,
} from "@/lib/providers/live/subscription";
import { CANCEL_REASONS } from "@/app/(account)/account/subscriptions/_components/cancel-reasons";
import { SubscriptionCard } from "@/app/(account)/account/subscriptions/_components/subscription-card";
import { CancelSteps } from "@/app/(account)/account/subscriptions/_components/cancel-steps";
import { manageOnShopifyUrl } from "@/app/(account)/account/subscriptions/_components/manage-url";
import { AccountDashboard } from "@/app/(account)/account/_components/dashboard-view";
import { buildAccountDashboard } from "@/app/(account)/account/_components/view-model";
import { mockSubscriptionProvider } from "@/lib/providers/mock/subscription";
import { mockAccountProvider } from "@/lib/providers/mock/account";
import { DEFAULT_MARKET } from "@/lib/market";

const providerMode = vi.hoisted(() => ({ live: false }));

vi.mock("@/lib/providers", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/providers")>();
  return {
    ...actual,
    getLiveProviderKeys: () =>
      providerMode.live ? new Set(["subscription"]) : new Set<string>(),
  };
});

const TEST_SHOP_ID = "999999999";
const GRAPHQL_URL = apiDiscoveryFixture.graphql_api;
const CONTRACT_ID = "gid://shopify/SubscriptionContract/1001";
const MANAGE_URL = `https://shopify.com/${TEST_SHOP_ID}/account`;

function createMemoryCookies(
  initial: Record<string, string> = {}
): CookieStoreAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get(name: string) {
      const value = store.get(name);
      return value !== undefined ? { value } : undefined;
    },
    set(name: string, value: string) {
      store.set(name, value);
    },
    delete(name: string) {
      store.delete(name);
    },
  };
}

function signedInCookies(): CookieStoreAdapter {
  return createMemoryCookies({
    [SESSION_COOKIE_NAMES.accessToken]: tokenFixture.access_token,
    [SESSION_COOKIE_NAMES.expiresAt]: new Date(
      Date.now() + 30 * 60 * 1000
    ).toISOString(),
    [SESSION_COOKIE_NAMES.customerId]: "gid://shopify/Customer/999000111",
  });
}

function jsonResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => JSON.stringify(data),
  } as unknown as Response;
}

type GraphqlBody = { query: string; variables: Record<string, unknown> };

function graphqlFetch(respond: (body: GraphqlBody) => Response) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    if (u.endsWith("/.well-known/customer-account-api")) {
      return jsonResponse(apiDiscoveryFixture);
    }
    if (u === GRAPHQL_URL) {
      return respond(JSON.parse(String(init?.body ?? "{}")));
    }
    return jsonResponse({}, 404);
  });
}

function graphqlCalls(fetchMock: ReturnType<typeof graphqlFetch>) {
  return fetchMock.mock.calls
    .filter(([url]) => String(url) === GRAPHQL_URL)
    .map(([, init]) => JSON.parse(String(init?.body)) as GraphqlBody);
}

function providerWith(
  fetchMock: ReturnType<typeof graphqlFetch>,
  cookies: CookieStoreAdapter = signedInCookies()
) {
  return new LiveSubscriptionProvider({
    shopId: TEST_SHOP_ID,
    clientId: "TEST-client-id",
    fetchImpl: fetchMock as unknown as typeof fetch,
    cookies,
  });
}

/** Detail response of contract 1001 with another status after a mutation. */
function detailWithStatus(status: string) {
  const contract = {
    ...subscriptionDetailFixture.data.customer.subscriptionContract,
    status,
  };
  return jsonResponse({
    data: { customer: { subscriptionContract: contract } },
  });
}

const LIVE_CAPABILITIES = {
  canSkip: true,
  canReschedule: false,
  canChangeFrequency: false,
  canSwapProduct: false,
  canChangeQuantity: false,
  canPause: true,
  canResume: true,
  canCancel: true,
  allowedIntervalDays: [30, 60, 90],
  cancelReasons: [...CANCEL_REASONS],
};

describe("W4-38 live subscriptions", () => {
  beforeEach(() => {
    vi.stubEnv("SHOPIFY_SHOP_ID", TEST_SHOP_ID);
    vi.stubEnv("SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID", "TEST-client-id");
    providerMode.live = false;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe("mapping helpers", () => {
    it.each([
      ["ACTIVE", "active"],
      ["PAUSED", "paused"],
      ["FAILED", "paused"],
      ["CANCELLED", "cancelled"],
      ["EXPIRED", "cancelled"],
      ["STALE", "cancelled"],
      ["SOMETHING_NEW", "cancelled"],
      [null, "cancelled"],
    ])("maps status %s to %s", (raw, expected) => {
      expect(mapSubscriptionStatus(raw)).toBe(expected);
    });

    it.each([
      [{ interval: "DAY", intervalCount: { count: 45 } }, 45],
      [{ interval: "WEEK", intervalCount: { count: 4 } }, 28],
      [{ interval: "MONTH", intervalCount: { count: 1 } }, 30],
      [{ interval: "MONTH", intervalCount: { count: 3 } }, 90],
      [{ interval: "YEAR", intervalCount: { count: 1 } }, 365],
      [{ interval: "MONTH", intervalCount: null }, 30],
      [{ interval: "WEEK" }, 7],
      [{ interval: "DECADE", intervalCount: { count: 1 } }, null],
      [null, null],
    ])("converts the policy %j to %s days", (policy, days) => {
      expect(policyToDays(policy)).toBe(days);
    });

    it("accepts only subscription contract ids, encoded or not", () => {
      expect(normalizeSubscriptionId(CONTRACT_ID)).toBe(CONTRACT_ID);
      expect(normalizeSubscriptionId(encodeURIComponent(CONTRACT_ID))).toBe(
        CONTRACT_ID
      );
      expect(normalizeSubscriptionId("sub_biohack_001")).toBeNull();
      expect(normalizeSubscriptionId("gid://shopify/Order/1")).toBeNull();
      expect(normalizeSubscriptionId("%E0%A4%A")).toBeNull();
    });
  });

  describe("list and get", () => {
    it("maps contracts to the Subscription contract and skips the unmappable one", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse(subscriptionsFixture));
      const subs = await providerWith(fetchMock).list();

      expect(subs.map((s) => s.id)).toEqual([
        "gid://shopify/SubscriptionContract/1001",
        "gid://shopify/SubscriptionContract/1002",
        "gid://shopify/SubscriptionContract/1004",
        "gid://shopify/SubscriptionContract/1003",
      ]);
      for (const sub of subs) {
        expect(SubscriptionSchema.safeParse(sub).success).toBe(true);
      }

      const [active, paused, failed, cancelled] = subs;
      expect(active).toMatchObject({
        status: "active",
        intervalDays: 30,
        nextBillingDate: "2026-12-05T12:00:00Z",
        createdAt: "2026-09-01T12:00:00Z",
      });
      expect(paused).toMatchObject({ status: "paused", intervalDays: 28 });
      expect(failed).toMatchObject({ status: "paused", intervalDays: 45 });
      expect(cancelled).toMatchObject({
        status: "cancelled",
        intervalDays: 365,
      });

      expect(active.lines).toEqual([
        {
          id: "gid://shopify/SubscriptionLine/5001",
          variantId: "gid://shopify/SubscriptionLine/5001",
          productTitle: "TEST Biohack - 1 Jar",
          quantity: 1,
          price: { amount: 55.25, currencyCode: "USD" },
          image: "https://cdn.shopify.com/s/files/test/biohack.png",
        },
        {
          id: "gid://shopify/SubscriptionLine/5002",
          variantId: "gid://shopify/SubscriptionLine/5002",
          productTitle: "TEST Powerhouse",
          quantity: 2,
          price: { amount: 20, currencyCode: "USD" },
          image: "https://cdn.shopify.com/s/files/test/powerhouse.png",
        },
      ]);
      // 55.25 + 36.00 (discounted line total) + 5.00 delivery
      expect(active.estimatedTotal).toEqual({
        amount: 96.25,
        currencyCode: "USD",
      });
      expect(active.deliveryAddress).toMatchObject({
        firstName: "Test",
        address1: "1 Test Street",
        address2: "Unit 4",
        city: "Austin",
        province: "TX",
        zip: "78701",
        country: "US",
      });
    });

    it("uses the next upcoming cycle when the contract has no next billing date", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse(subscriptionsFixture));
      const subs = await providerWith(fetchMock).list();
      expect(subs[1].nextBillingDate).toBe("2026-12-20T12:00:00Z");
    });

    it("maps a contract with missing optional fields", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse(subscriptionsSparseFixture)
      );
      const [sub] = await providerWith(fetchMock).list();

      expect(sub.status).toBe("paused");
      expect(sub.intervalDays).toBe(30);
      expect(sub.nextBillingDate).toBe("2026-07-01T12:00:00Z");
      expect(sub.deliveryAddress).toBeUndefined();
      expect(sub.lines).toHaveLength(1);
      expect(sub.lines[0]).toMatchObject({
        productTitle: "TEST Sparse",
        price: { amount: 0, currencyCode: "USD" },
      });
      expect(sub.lines[0].image).toBeUndefined();
      expect(sub.estimatedTotal).toEqual({ amount: 0, currencyCode: "USD" });
    });

    it("returns an empty list for a customer without subscriptions", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse(subscriptionsEmptyFixture)
      );
      expect(await providerWith(fetchMock).list()).toEqual([]);
    });

    it("asks only for fields and arguments of the Customer Account API", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse(subscriptionsFixture));
      await providerWith(fetchMock).list();
      const [call] = graphqlCalls(fetchMock);
      expect(call.query).toContain("subscriptionContracts(first: $first");
      expect(call.query).toContain("upcomingBillingCycles");
      expect(call.variables).toEqual({ first: 50 });
    });

    it("returns [] and null without a session, with no GraphQL call", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse(subscriptionsFixture));
      const provider = providerWith(fetchMock, createMemoryCookies());

      expect(await provider.list()).toEqual([]);
      expect(await provider.get(CONTRACT_ID)).toBeNull();
      expect(graphqlCalls(fetchMock)).toHaveLength(0);
    });

    it.each([401, 403])("returns [] and null on %s", async (status) => {
      const fetchMock = graphqlFetch(() => jsonResponse({}, status));
      const provider = providerWith(fetchMock);
      expect(await provider.list()).toEqual([]);
      expect(await provider.get(CONTRACT_ID)).toBeNull();
    });

    it("throws on 5xx instead of falling back to test data", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse({}, 503));
      await expect(providerWith(fetchMock).list()).rejects.toThrow(/503/);
      await expect(providerWith(fetchMock).get(CONTRACT_ID)).rejects.toThrow(
        /503/
      );
    });

    it("throws on GraphQL errors", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse({ errors: [{ message: "Access denied" }] })
      );
      await expect(providerWith(fetchMock).list()).rejects.toThrow(
        /Access denied/
      );
    });

    it("gets one contract by id, with or without URL encoding", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse(subscriptionDetailFixture)
      );
      const provider = providerWith(fetchMock);

      const sub = await provider.get(encodeURIComponent(CONTRACT_ID));
      expect(sub?.id).toBe(CONTRACT_ID);
      expect(graphqlCalls(fetchMock)[0].variables).toEqual({ id: CONTRACT_ID });
    });

    it("returns null for an unknown contract and for ids that are not contracts", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse({ data: { customer: { subscriptionContract: null } } })
      );
      const provider = providerWith(fetchMock);

      expect(await provider.get(CONTRACT_ID)).toBeNull();
      expect(await provider.get("sub_biohack_001")).toBeNull();
      expect(graphqlCalls(fetchMock)).toHaveLength(1);
    });
  });

  describe("capabilities", () => {
    it("reflects what the API allows and needs no session or network", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse({}));
      const provider = providerWith(fetchMock, createMemoryCookies());

      expect(await provider.capabilities()).toEqual(LIVE_CAPABILITIES);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("actions", () => {
    it.each([
      ["pause", "subscriptionContractPause", "PAUSED"],
      ["resume", "subscriptionContractActivate", "ACTIVE"],
      ["cancel", "subscriptionContractCancel", "CANCELLED"],
    ] as const)(
      "%s runs %s and returns the re-fetched contract",
      async (action, mutationField, newStatus) => {
        const fetchMock = graphqlFetch((body) =>
          body.query.includes("mutation ")
            ? jsonResponse({
                data: {
                  [mutationField]: {
                    contract: { id: CONTRACT_ID, status: newStatus },
                    userErrors: [],
                  },
                },
              })
            : detailWithStatus(newStatus)
        );
        const provider = providerWith(fetchMock);

        const sub =
          action === "cancel"
            ? await provider.cancel(CONTRACT_ID, "Other", "TEST feedback")
            : await provider[action](CONTRACT_ID);

        const [mutation, refetch] = graphqlCalls(fetchMock);
        expect(mutation.query).toContain(`${mutationField}(`);
        expect(mutation.variables).toEqual({
          subscriptionContractId: CONTRACT_ID,
        });
        expect(refetch.query).toContain("subscriptionContract(id: $id)");
        expect(sub.status).toBe(
          { PAUSED: "paused", ACTIVE: "active", CANCELLED: "cancelled" }[
            newStatus
          ]
        );
      }
    );

    it("skips the first upcoming cycle that is not skipped yet", async () => {
      const fetchMock = graphqlFetch((body) => {
        if (body.query.includes("mutation ")) {
          return jsonResponse({
            data: {
              subscriptionBillingCycleSkip: {
                billingCycle: { cycleIndex: 3, skipped: true },
                userErrors: [],
              },
            },
          });
        }
        return jsonResponse(subscriptionDetailFixture);
      });

      const sub = await providerWith(fetchMock).skip(CONTRACT_ID);

      const mutation = graphqlCalls(fetchMock).find((c) =>
        c.query.includes("mutation ")
      );
      expect(mutation?.query).toContain("subscriptionBillingCycleSkip(");
      expect(mutation?.variables).toEqual({
        billingCycleInput: {
          contractId: CONTRACT_ID,
          selector: { index: 3 },
        },
      });
      expect(sub.id).toBe(CONTRACT_ID);
    });

    it("refuses to skip when there is no upcoming delivery", async () => {
      const fetchMock = graphqlFetch(() =>
        jsonResponse({
          data: {
            customer: {
              subscriptionContract: {
                ...subscriptionDetailFixture.data.customer.subscriptionContract,
                upcomingBillingCycles: { nodes: [] },
              },
            },
          },
        })
      );
      await expect(providerWith(fetchMock).skip(CONTRACT_ID)).rejects.toThrow(
        /no upcoming delivery/i
      );
      expect(graphqlCalls(fetchMock)).toHaveLength(1);
    });

    it.each([
      ["pause", "subscriptionContractPause"],
      ["resume", "subscriptionContractActivate"],
      ["cancel", "subscriptionContractCancel"],
      ["skip", "subscriptionBillingCycleSkip"],
    ] as const)("%s throws the readable userErrors", async (action, field) => {
      const payload = userErrorsFixture[field];
      const fetchMock = graphqlFetch((body) =>
        body.query.includes("mutation ")
          ? jsonResponse({ data: { [field]: payload } })
          : jsonResponse(subscriptionDetailFixture)
      );
      const provider = providerWith(fetchMock);

      const run =
        action === "cancel"
          ? provider.cancel(CONTRACT_ID, "Other")
          : provider[action](CONTRACT_ID);
      await expect(run).rejects.toThrow(payload.userErrors[0].message);
    });

    it("does not re-fetch after a failed mutation", async () => {
      const field = "subscriptionContractPause";
      const fetchMock = graphqlFetch(() =>
        jsonResponse({ data: { [field]: userErrorsFixture[field] } })
      );
      await expect(
        providerWith(fetchMock).pause(CONTRACT_ID)
      ).rejects.toThrow();
      expect(graphqlCalls(fetchMock)).toHaveLength(1);
    });

    it("requires a session and a valid contract id for every mutation", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse({}));
      const anonymous = providerWith(fetchMock, createMemoryCookies());
      await expect(anonymous.pause(CONTRACT_ID)).rejects.toThrow(
        /Authentication required/
      );
      await expect(
        providerWith(fetchMock).pause("sub_biohack_001")
      ).rejects.toThrow(/not found/i);
      expect(graphqlCalls(fetchMock)).toHaveLength(0);
    });

    it("throws a clear not supported error for what the API cannot do, without calling it", async () => {
      const fetchMock = graphqlFetch(() => jsonResponse({}));
      const provider = providerWith(fetchMock);

      await expect(
        provider.reschedule(CONTRACT_ID, "2027-01-01T00:00:00Z")
      ).rejects.toThrow(/not supported/i);
      await expect(provider.changeFrequency(CONTRACT_ID, 60)).rejects.toThrow(
        /not supported/i
      );
      await expect(
        provider.swapProduct(CONTRACT_ID, "line", "variant")
      ).rejects.toThrow(/not supported/i);
      await expect(
        provider.changeQuantity(CONTRACT_ID, "line", 2)
      ).rejects.toThrow(/not supported/i);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("Shopify account link", () => {
    it("builds the customer account URL from the shop id", () => {
      expect(getShopifyAccountUrl()).toBe(MANAGE_URL);
      expect(getSubscriptionManageUrl()).toBe(MANAGE_URL);
    });

    it("is null when the shop is not configured", () => {
      vi.stubEnv("SHOPIFY_SHOP_ID", "");
      expect(getSubscriptionManageUrl()).toBeNull();
    });

    it("is offered only when the subscription provider is live", () => {
      providerMode.live = false;
      expect(manageOnShopifyUrl()).toBeNull();
      providerMode.live = true;
      expect(manageOnShopifyUrl()).toBe(MANAGE_URL);
    });
  });

  describe("UI", () => {
    const activeSub = SubscriptionSchema.parse({
      id: CONTRACT_ID,
      status: "active",
      nextBillingDate: "2026-12-05T12:00:00Z",
      intervalDays: 30,
      lines: [
        {
          id: "line_1",
          variantId: "line_1",
          productTitle: "TEST Biohack",
          quantity: 1,
          price: { amount: 55.25, currencyCode: "USD" },
        },
      ],
      estimatedTotal: { amount: 55.25, currencyCode: "USD" },
      createdAt: "2026-09-01T12:00:00Z",
    });

    it("live card replaces unsupported controls with a Manage on Shopify link", () => {
      render(
        <SubscriptionCard
          subscription={activeSub}
          capabilities={LIVE_CAPABILITIES}
          market={DEFAULT_MARKET}
          manageUrl={MANAGE_URL}
        />
      );

      const link = screen.getByRole("link", { name: "Manage on Shopify" });
      expect(link.getAttribute("href")).toBe(MANAGE_URL);
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(screen.getByRole("button", { name: "Skip next" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Change date" })).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Change frequency" })
      ).toBeNull();
      expect(screen.queryByRole("button", { name: "Swap product" })).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Edit quantity" })
      ).toBeNull();
      expect(screen.queryByRole("button", { name: "Resume" })).toBeNull();
      expect(
        screen.getByRole("link", { name: "Cancel subscription" })
      ).toBeTruthy();
    });

    it("live card offers Resume for a paused subscription", () => {
      render(
        <SubscriptionCard
          subscription={{ ...activeSub, status: "paused" }}
          capabilities={LIVE_CAPABILITIES}
          market={DEFAULT_MARKET}
          manageUrl={MANAGE_URL}
        />
      );
      expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Skip next" })).toBeNull();
    });

    it("mock card is unchanged: every control, no Shopify link", async () => {
      const capabilities = await mockSubscriptionProvider.capabilities();
      render(
        <SubscriptionCard
          subscription={activeSub}
          capabilities={capabilities}
          market={DEFAULT_MARKET}
        />
      );
      for (const name of [
        "Skip next",
        "Change date",
        "Change frequency",
        "Swap product",
        "Edit quantity",
        "Pause",
      ]) {
        expect(screen.getByRole("button", { name })).toBeTruthy();
      }
      expect(screen.queryByRole("button", { name: "Resume" })).toBeNull();
      expect(
        screen.queryByRole("link", { name: "Manage on Shopify" })
      ).toBeNull();
    });

    it("live cancel flow links to Shopify for the frequency change", () => {
      render(
        <CancelSteps
          subscription={activeSub}
          capabilities={LIVE_CAPABILITIES}
          locale="en-US"
          manageUrl={MANAGE_URL}
        />
      );
      expect(
        screen
          .getByRole("link", { name: "Manage on Shopify" })
          .getAttribute("href")
      ).toBe(MANAGE_URL);
      expect(
        screen.getByRole("button", { name: "Skip next delivery" })
      ).toBeTruthy();
      expect(screen.queryByRole("button", { name: /Switch to/ })).toBeNull();
    });

    it("mock cancel flow is unchanged", async () => {
      render(
        <CancelSteps
          subscription={activeSub}
          capabilities={await mockSubscriptionProvider.capabilities()}
          locale="en-US"
        />
      );
      expect(
        screen.queryByRole("link", { name: "Manage on Shopify" })
      ).toBeNull();
      expect(
        screen.getByRole("button", { name: "Skip next delivery" })
      ).toBeTruthy();
      expect(
        screen.getByRole("button", { name: /Switch to 60 days/ })
      ).toBeTruthy();
    });

    async function dashboardView(manageUrl: string | null, live: boolean) {
      const customer = await mockAccountProvider.getCustomer();
      return buildAccountDashboard({
        customer: customer!,
        subscriptions: [activeSub],
        orders: [],
        capabilities: live
          ? LIVE_CAPABILITIES
          : await mockSubscriptionProvider.capabilities(),
        market: DEFAULT_MARKET,
        manageUrl,
      });
    }

    it("live dashboard links to Shopify instead of Change date and Edit items", async () => {
      render(<AccountDashboard view={await dashboardView(MANAGE_URL, true)} />);
      expect(
        screen
          .getByRole("link", { name: "Manage on Shopify" })
          .getAttribute("href")
      ).toBe(MANAGE_URL);
      expect(
        screen.getByRole("button", { name: "Skip this delivery" })
      ).toBeTruthy();
      expect(screen.queryByRole("link", { name: "Change date" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Edit items" })).toBeNull();
    });

    it("mock dashboard is unchanged", async () => {
      render(<AccountDashboard view={await dashboardView(null, false)} />);
      expect(
        screen.queryByRole("link", { name: "Manage on Shopify" })
      ).toBeNull();
      expect(screen.getByRole("link", { name: "Change date" })).toBeTruthy();
      expect(screen.getByRole("link", { name: "Edit items" })).toBeTruthy();
    });
  });
});
