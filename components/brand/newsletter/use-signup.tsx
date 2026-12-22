"use client";

import React, { type ReactNode } from "react";
import { SupportEmailLink } from "@/components/brand/support-email-link";
import { useTurnstile } from "@/components/brand/use-turnstile";
import { readHoneypot } from "@/lib/forms/honeypot";
import type { SignupSource } from "@/lib/forms/newsletter";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { subscribeNewsletter } from "./actions";

type Outcome =
  | { success: true }
  | {
      success: false;
      error: ReactNode;
      /** The focus is on the security check: leave it there. */
      needsCheck?: boolean;
    };

/**
 * One newsletter form. Call `start` when the person types, render `widget` above
 * the submit button and a HoneypotField inside the form.
 */
export function useSignup(source: SignupSource) {
  const { start, getToken, widget } = useTurnstile(
    "newsletter",
    NEWSLETTER_ENABLED
  );

  async function signUp(
    form: HTMLFormElement,
    email: string
  ): Promise<Outcome> {
    const honeypot = readHoneypot(new FormData(form));
    const turnstileToken = await getToken();
    if (turnstileToken === null)
      return {
        success: false,
        error: "Complete the security check above the button, then try again.",
        needsCheck: true,
      };
    const result = await subscribeNewsletter(source, email, {
      honeypot,
      turnstileToken,
    }).catch(() => ({ success: false, message: undefined }));
    if (result.success) return { success: true };
    return {
      success: false,
      error: (
        <>
          {result.message ?? "We could not sign you up. Please try again."} You
          can also email <SupportEmailLink />
        </>
      ),
    };
  }

  return { signUp, start, widget };
}
