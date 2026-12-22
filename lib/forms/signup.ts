import { FormMailError, recipientFor } from "./mail";
import {
  NEWSLETTER_CONSENT_TEXT,
  type Signup,
  type SignupSource,
} from "./newsletter";
import { shopifyAdmin, shopifyMutation } from "./shopify";

const FIND = `query NewsletterCustomer($email: String!) {
  customerByIdentifier(identifier: { emailAddress: $email }) {
    id
    defaultEmailAddress { marketingState }
  }
}`;

const CREATE = `mutation NewsletterCreate($input: CustomerInput!) {
  customerCreate(input: $input) { userErrors { field message } }
}`;

// Mutations run in this order, so the proof is there before the consent.
const SUBSCRIBE = `mutation NewsletterSubscribe(
  $id: ID!
  $tags: [String!]!
  $metafields: [MetafieldsSetInput!]!
  $consent: CustomerEmailMarketingConsentInput!
) {
  tagsAdd(id: $id, tags: $tags) { userErrors { field message } }
  metafieldsSet(metafields: $metafields) { userErrors { field message } }
  customerEmailMarketingConsentUpdate(
    input: { customerId: $id, emailMarketingConsent: $consent }
  ) { userErrors { field message } }
}`;

const consentAt = (at: string) => ({
  marketingState: "SUBSCRIBED",
  marketingOptInLevel: "SINGLE_OPT_IN",
  consentUpdatedAt: at,
});

const proofOf = (source: string, at: string) => ({
  namespace: "nadeon",
  key: "newsletter_consent",
  type: "json",
  value: JSON.stringify({ text: NEWSLETTER_CONSENT_TEXT, source, at }),
});

/** Only after this person agreed to NEWSLETTER_CONSENT_TEXT: it undoes a cancellation. */
export async function subscribeCustomer(
  id: string,
  source: SignupSource | "account",
  at: string
): Promise<void> {
  const refusals = await shopifyMutation(SUBSCRIBE, {
    id,
    tags: [`newsletter-${source}`],
    metafields: [{ ...proofOf(source, at), ownerId: id }],
    consent: consentAt(at),
  });
  if (refusals.length > 0) throw new FormMailError("shopify_refused", true);
}

/**
 * Signs one person up as a Shopify customer who accepts marketing emails. Only
 * someone new, or who never chose, is subscribed: whoever cancelled stays
 * cancelled until they ask support, since anybody can type their address here.
 * Safe to repeat: the second time finds them subscribed.
 */
export async function sendSignup(
  { email: address, source }: Signup,
  signedUpAt: Date
): Promise<void> {
  const email = recipientFor(address);
  const at = signedUpAt.toISOString();

  const { customerByIdentifier: customer } = await shopifyAdmin<{
    customerByIdentifier: {
      id: string;
      defaultEmailAddress: { marketingState: string } | null;
    } | null;
  }>(FIND, { email });
  if (customer) {
    if (customer.defaultEmailAddress?.marketingState === "NOT_SUBSCRIBED")
      await subscribeCustomer(customer.id, source, at);
    return;
  }

  const refusals = await shopifyMutation(CREATE, {
    input: {
      email,
      tags: [`newsletter-${source}`],
      emailMarketingConsent: consentAt(at),
      metafields: [proofOf(source, at)],
    },
  });
  if (refusals.length === 0) return;
  if (refusals.some(({ field }) => !field?.includes("email")))
    throw new FormMailError("shopify_refused", true);
  // Created by somebody else since the lookup: the next try finds them.
  if (refusals.some(({ message }) => /taken/i.test(message)))
    throw new FormMailError("shopify_email_taken");
  // The address itself is no good, so neither a retry nor support can help.
}
