import type { AccountProvider } from "@/lib/contracts/account";
import {
  EmailPreferencesSchema,
  type EmailPreferences,
  type EmailPreferencesProvider,
  type SaveEmailPreferencesInput,
} from "@/lib/contracts/email-preferences";
import { FormMailError } from "@/lib/forms/mail";
import { shopifyAdmin, shopifyMutation } from "@/lib/forms/shopify";
import { subscribeCustomer } from "@/lib/forms/signup";

/** Tags the newsletter segments leave out. Change them in emails/README.md too. */
const NO_HUMAN = "no-human-news";
const NO_PET = "no-pet-news";

const READ = `query EmailPreferences($id: ID!) {
  customer(id: $id) { tags defaultEmailAddress { marketingState } }
}`;

const UNSUBSCRIBE = `mutation Unsubscribe($id: ID!) {
  customerEmailMarketingConsentUpdate(input: {
    customerId: $id
    emailMarketingConsent: { marketingState: UNSUBSCRIBED }
  }) { userErrors { field message } }
}`;

const changeLine = (alias: string, tag: string, wanted: boolean) =>
  `${alias}: ${wanted ? "tagsRemove" : "tagsAdd"}(id: $id, tags: ["${tag}"]) { userErrors { field message } }`;

async function change(query: string, id: string): Promise<void> {
  const refusals = await shopifyMutation(query, { id });
  if (refusals.length > 0) throw new FormMailError("shopify_refused", true);
}

/**
 * The signed-in customer's marketing emails, kept in Shopify. It has no digest
 * and no other topics, so those always come back off.
 */
export class LiveEmailPreferencesProvider implements EmailPreferencesProvider {
  constructor(private account: Pick<AccountProvider, "getCustomer">) {}

  /** From the account API, never from a cookie: the Admin API obeys any id. */
  private async customerId(): Promise<string> {
    const customer = await this.account.getCustomer();
    if (!customer) throw new Error("Sign in to change email preferences");
    return customer.id;
  }

  async getPreferences(): Promise<EmailPreferences> {
    const { customer } = await shopifyAdmin<{
      customer: {
        tags: string[];
        defaultEmailAddress: { marketingState: string } | null;
      } | null;
    }>(READ, { id: await this.customerId() });
    if (!customer) throw new Error("Customer not found");
    return EmailPreferencesSchema.parse({
      ordersAndShipping: true,
      topics: {
        subscriptionReminders: false,
        humanNews: !customer.tags.includes(NO_HUMAN),
        petNews: !customer.tags.includes(NO_PET),
        journal: false,
        offers: false,
      },
      frequency: null,
      unsubscribedAll:
        customer.defaultEmailAddress?.marketingState !== "SUBSCRIBED",
    });
  }

  async savePreferences({
    topics,
  }: SaveEmailPreferencesInput): Promise<EmailPreferences> {
    await change(
      `mutation SaveEmailPreferences($id: ID!) {
        ${changeLine("human", NO_HUMAN, topics.humanNews)}
        ${changeLine("pet", NO_PET, topics.petNews)}
      }`,
      await this.customerId()
    );
    return this.getPreferences();
  }

  async unsubscribe(): Promise<EmailPreferences> {
    await change(UNSUBSCRIBE, await this.customerId());
    return this.getPreferences();
  }

  async resubscribe(): Promise<EmailPreferences> {
    await subscribeCustomer(
      await this.customerId(),
      "account",
      new Date().toISOString()
    );
    return this.getPreferences();
  }
}
