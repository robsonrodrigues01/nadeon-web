"use server";

import { z } from "zod";
import type {
  FormsProvider,
  FormSubmissionResult,
} from "@/lib/contracts/forms";
import { SubmissionRefusedError, type RobotChecks } from "@/lib/forms/guard";
import { SignupSchema, type SignupSource } from "@/lib/forms/newsletter";
import { NotVerifiedError } from "@/lib/forms/turnstile";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { formsProvider } from "@/lib/providers";

/** The contract plus the robot checks, which only the live provider reads. */
type GuardedProvider = FormsProvider & {
  subscribe(
    source: string,
    email: string,
    consent: boolean,
    checks: RobotChecks
  ): Promise<FormSubmissionResult>;
};

const ChecksSchema = z.object({
  honeypot: z.string().optional(),
  turnstileToken: z.string().optional(),
});

/** `message` says what went wrong and is safe to show. */
export type SignupResult = { success: boolean; message?: string };

const refuse = (message: string): SignupResult => ({ success: false, message });

/**
 * Succeeds once the signup is stored, before Shopify is asked, so the answer says
 * nothing about the address. Submitting the form is the consent: every form shows
 * NEWSLETTER_CONSENT_TEXT next to its button.
 */
export async function subscribeNewsletter(
  source: SignupSource,
  email: string,
  checks: RobotChecks
): Promise<SignupResult> {
  if (!NEWSLETTER_ENABLED) return refuse("Newsletter signup is not open yet.");

  const signup = SignupSchema.safeParse({ source, email });
  const robot = ChecksSchema.safeParse(checks);
  if (!signup.success || !robot.success)
    return refuse("Please enter a valid email address.");

  const failed = refuse("We could not sign you up. Please try again.");
  try {
    const provider: GuardedProvider = formsProvider;
    const { success } = await provider.subscribe(
      signup.data.source,
      signup.data.email,
      true,
      robot.data
    );
    return success ? { success } : failed;
  } catch (error) {
    if (error instanceof SubmissionRefusedError)
      return refuse(
        "We could not sign you up: too many signups in a short time. Try again later."
      );
    if (error instanceof NotVerifiedError)
      return refuse(
        "We could not sign you up: the security check did not go through. An ad blocker, a VPN or your network may be blocking it. Try again."
      );
    console.error("[Newsletter] Signup failed", { code: "provider_error" });
    return failed;
  }
}
