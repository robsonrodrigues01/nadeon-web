import { z } from "zod";
import { SUPPORT_EMAIL } from "@/lib/support";

/** Where the form was. Never what the person answered: not even the quiz species. */
export const SIGNUP_SOURCES = [
  "human-footer",
  "pet-footer",
  "human-popup",
  "pet-popup",
  "human-page",
  "pet-page",
  "human-quiz",
  "pet-quiz",
] as const;
export type SignupSource = (typeof SIGNUP_SOURCES)[number];

/** Everything kept about a signup. The live provider refuses any other source. */
export const SignupSchema = z.object({
  email: z.string().trim().max(254).email(),
  source: z.enum(SIGNUP_SOURCES),
});
export type Signup = z.infer<typeof SignupSchema>;

/** Saved word for word with each customer in Shopify, as proof of what they accepted. */
export const NEWSLETTER_CONSENT_TEXT =
  "By signing up, you agree to receive marketing emails from Nadeon Labs and to our Terms and Privacy Policy. Unsubscribe anytime.";

/** Must match the discount created in Shopify. Shown next to every signup form. */
export const COUPON_TERMS =
  "10% code: first order only, once per customer. One-time purchases, Human and Pet. Cannot be combined with other discounts.";

/**
 * The same for a new, a repeated and a cancelled address, so it tells nobody who
 * is on the list. Only a new one gets an email.
 */
export const SIGNUP_RECEIVED = `Check your inbox, and your spam folder too. The email can take until the next day to arrive. Signed up before? Look for our earlier email. Unsubscribed before? Write to ${SUPPORT_EMAIL} to come back.`;
