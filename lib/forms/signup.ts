import { FormMailError, recipientFor } from "./mail";
import { NEWSLETTER_CONSENT_TEXT, type Signup } from "./newsletter";
import { shopifyAdmin } from "./shopify";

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

type Payload = {
  userErrors: { field: string[] | null; message: string }[];
} | null;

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
  const tags = [`newsletter-${source}`];
  const consent = {
    marketingState: "SUBSCRIBED",
    marketingOptInLevel: "SINGLE_OPT_IN",
    consentUpdatedAt: at,
  };
  const proof = {
    namespace: "nadeon",
    key: "newsletter_consent",
    type: "json",
    value: JSON.stringify({ text: NEWSLETTER_CONSENT_TEXT, source, at }),
  };

  const { customerByIdentifier: customer } = await shopifyAdmin<{
    customerByIdentifier: {
      id: string;
      defaultEmailAddress: { marketingState: string } | null;
    } | null;
  }>(FIND, { email });
  if (
    customer &&
    customer.defaultEmailAddress?.marketingState !== "NOT_SUBSCRIBED"
  )
    return;

  const result = await shopifyAdmin<Record<string, Payload>>(
    customer ? SUBSCRIBE : CREATE,
    customer
      ? {
          id: customer.id,
          tags,
          metafields: [{ ...proof, ownerId: customer.id }],
          consent,
        }
      : {
          input: {
            email,
            tags,
            emailMarketingConsent: consent,
            metafields: [proof],
          },
        }
  );
  const refusals = Object.values(result).flatMap(
    (payload) => payload?.userErrors ?? []
  );
  if (refusals.length === 0) return;
  if (!customer && refusals.every(({ field }) => field?.includes("email"))) {
    // Created by somebody else since the lookup: the next try finds them.
    if (refusals.some(({ message }) => /taken/i.test(message)))
      throw new FormMailError("shopify_email_taken");
    // The address itself is no good, so neither a retry nor support can help.
    return;
  }
  throw new FormMailError("shopify_refused", true);
}
