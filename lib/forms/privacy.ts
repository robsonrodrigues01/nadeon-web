import type { PrivacyRequestType } from "@/lib/contracts/forms";

// Proposed legal copy, waiting for the lawyer's review: docs/legal-do-not-sell-proposta.md

/** Business days to confirm a request. */
export const PRIVACY_CONFIRMATION_DAYS = 5;

/** Calendar days to complete a request, counted from its submission. */
export const OPT_OUT_DAYS = 10;
export const OTHER_REQUEST_DAYS = 30;

/** Opt-outs need only an email and must never wait for an identity check. */
export function isOptOut(type: PrivacyRequestType): boolean {
  return type === "do_not_sell" || type === "opt_out";
}

export function privacyDays(type: PrivacyRequestType): number {
  return isOptOut(type) ? OPT_OUT_DAYS : OTHER_REQUEST_DAYS;
}

/** The due date, as `2027-01-01` and in words. */
export function privacyDueDate(type: PrivacyRequestType, submittedAt: Date) {
  const due = new Date(submittedAt.getTime() + privacyDays(type) * 86_400_000);
  // Hawaii has the earliest date in the US, so this is never later than the
  // date the person counts to. It also has no daylight saving time.
  const timeZone = "Pacific/Honolulu";
  return {
    iso: due.toLocaleDateString("en-CA", { timeZone }),
    words: due.toLocaleDateString("en-US", { timeZone, dateStyle: "long" }),
  };
}
