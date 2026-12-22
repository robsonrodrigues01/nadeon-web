import {
  FormMailError,
  mailyteError,
  postToMailyte,
  recipientFor,
} from "./mail";
import type { Signup } from "./newsletter";

/**
 * Nothing left to do. `refused_suppressed` is a blocked address and
 * `pending_confirmation` someone who had cancelled: Mailyte asks them first.
 */
const SETTLED = [
  "subscribed",
  "confirmed",
  "duplicate",
  "pending_confirmation",
  "refused_suppressed",
  "refused_check",
  "refused_bot",
];

/** The address itself is no good, so neither a retry nor support can help. */
const BAD_ADDRESS = [
  "invalid_email",
  "undeliverable_email",
  "disposable_email",
  "role_address",
];

/**
 * Signs one person up through the Mailyte form, never through `/contacts`: that
 * one can resubscribe a person who cancelled.
 * https://mailyte.com/developer/api/form-signups/post-forms-form-submissions
 */
export async function sendSignup(id: string, { email, source }: Signup) {
  const form = process.env.MAILYTE_NEWSLETTER_FORM_ID;
  if (!form) throw new FormMailError("newsletter_form_missing");

  const response = await postToMailyte(
    `forms/${encodeURIComponent(form)}/submissions`,
    id,
    { email: recipientFor(email), consent: true, campaign: source }
  );
  const answer = await response.json().catch(() => null);
  if (!response.ok) {
    if (BAD_ADDRESS.includes(answer?.error_code)) return;
    // A 409 is otherwise a request still being processed.
    if (answer?.error_code === "form_not_live")
      throw new FormMailError("form_not_live", true);
    throw mailyteError(response);
  }
  // A retry with the same key gets the same answer back.
  if (!answer) throw new FormMailError("mailyte_unreadable");
  const outcome = answer.data?.outcome;
  if (SETTLED.includes(outcome)) return;
  // Over the plan's contact limit: Mailyte keeps the signup, somebody must release it.
  throw new FormMailError(
    outcome === "held_limit" ? "held_limit" : "unknown_outcome",
    true
  );
}
