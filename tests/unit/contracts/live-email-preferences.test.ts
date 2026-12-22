import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/forms/newsletter";
import { LiveEmailPreferencesProvider } from "@/lib/providers/live/email-preferences";
import { backend, fakeFetch } from "@/tests/fixtures/forms-backend";

const EMAIL = "ana@example.com";
const ID = "gid://shopify/Customer/9";
const NOW = "2027-01-10T12:00:00.000Z";

const account = { getCustomer: vi.fn() };
const provider = new LiveEmailPreferencesProvider(account);
const customer = () => backend.customers.get(EMAIL)!;
const topics = (humanNews: boolean, petNews: boolean) => ({
  subscriptionReminders: false,
  humanNews,
  petNews,
  journal: false,
  offers: false,
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(NOW) });
  backend.reset();
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test-shop.myshopify.com");
  vi.stubEnv("SHOPIFY_ADMIN_CLIENT_ID", "client-id");
  vi.stubEnv("SHOPIFY_ADMIN_CLIENT_SECRET", "client-secret");
  account.getCustomer.mockResolvedValue({ id: ID });
  backend.customers.set(EMAIL, {
    id: ID,
    marketingState: "SUBSCRIBED",
    tags: ["vip"],
    metafields: {},
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("live email preferences in Shopify", () => {
  it("gets both lines by default and remembers the one turned off", async () => {
    expect(await provider.getPreferences()).toEqual({
      ordersAndShipping: true,
      topics: topics(true, true),
      frequency: null,
      unsubscribedAll: false,
    });

    const saved = await provider.savePreferences({
      topics: topics(true, false),
      frequency: null,
    });
    expect(saved.topics).toEqual(topics(true, false));
    expect(customer().tags).toEqual(["vip", "no-pet-news"]);
    expect(await provider.getPreferences()).toEqual(saved);

    await provider.savePreferences({
      topics: topics(false, true),
      frequency: null,
    });
    expect(customer().tags).toEqual(["vip", "no-human-news"]);
  });

  it("unsubscribes, and resubscribes with proof, keeping the choice of lines", async () => {
    customer().tags.push("no-pet-news");
    expect((await provider.unsubscribe()).unsubscribedAll).toBe(true);
    expect(customer().marketingState).toBe("UNSUBSCRIBED");
    expect((await provider.getPreferences()).unsubscribedAll).toBe(true);

    const back = await provider.resubscribe();
    expect(back.unsubscribedAll).toBe(false);
    expect(back.topics.petNews).toBe(false);
    expect(customer()).toMatchObject({
      marketingState: "SUBSCRIBED",
      consent: {
        marketingOptInLevel: "SINGLE_OPT_IN",
        consentUpdatedAt: NOW,
      },
    });
    expect(
      JSON.parse(customer().metafields["nadeon.newsletter_consent"])
    ).toEqual({ text: NEWSLETTER_CONSENT_TEXT, source: "account", at: NOW });
  });

  it("treats a customer who never subscribed as not on the list", async () => {
    customer().marketingState = "NOT_SUBSCRIBED";
    expect((await provider.getPreferences()).unsubscribedAll).toBe(true);
  });

  it("throws instead of confirming what Shopify did not save", async () => {
    backend.shopify = ({ body }) =>
      String(body.query ?? "").startsWith("mutation")
        ? Response.json({
            data: { any: { userErrors: [{ field: null, message: EMAIL }] } },
          })
        : undefined;
    await expect(provider.unsubscribe()).rejects.toThrow("shopify_refused");
    await expect(provider.resubscribe()).rejects.toThrow("shopify_refused");
    await expect(
      provider.savePreferences({ topics: topics(true, true), frequency: null })
    ).rejects.toThrow("shopify_refused");
  });

  it("touches nobody without a signed-in customer", async () => {
    account.getCustomer.mockResolvedValue(null);
    await expect(provider.unsubscribe()).rejects.toThrow();
    await expect(provider.getPreferences()).rejects.toThrow();
    expect(backend.shopifySent).toEqual([]);
  });
});
