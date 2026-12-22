"use client";

import React, { type FormEvent, type ReactNode, useId, useState } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { HoneypotField } from "@/components/brand/honeypot-field";
import { COUPON_TERMS, SIGNUP_RECEIVED } from "@/lib/forms/newsletter";
import { cn } from "@/lib/utils";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { ConsentText } from "./consent-text";
import { newsletterSchema } from "./schema";
import { useSignup } from "./use-signup";

export type NewsletterVariant = "human" | "pet";

export interface NewsletterProps {
  variant?: NewsletterVariant;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  className?: string;
  id?: string;
}

export function Newsletter({
  variant = "human",
  title,
  subtitle,
  buttonText = "Get 10% off",
  className,
  id,
}: NewsletterProps) {
  const componentId = useId();
  const inputId = id ?? `newsletter-email-${componentId}`;
  const errorId = `newsletter-error-${componentId}`;
  const statusId = `newsletter-status-${componentId}`;

  const { signUp, start, widget } = useSignup(
    variant === "pet" ? "pet-page" : "human-page"
  );
  const resolvedTitle =
    title ?? (variant === "pet" ? "Join the pack" : "Join the Nadeon list");
  const resolvedSubtitle =
    subtitle ??
    "10% off your first order, plus new science, launches and members-only offers. No spam.";

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailTouched, setEmailTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<ReactNode>(null);
  const [isDone, setIsDone] = useState(false);

  const validateEmail = (value: string) => {
    const parsed = newsletterSchema.safeParse({ email: value });
    setEmailError(
      parsed.success ? null : (parsed.error.issues[0]?.message ?? null)
    );
    return parsed;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailTouched(true);
    const parsed = validateEmail(email);
    if (!parsed.success) return;

    const form = event.currentTarget;
    setServerError(null);
    setIsSubmitting(true);
    const outcome = await signUp(form, parsed.data.email);
    if (outcome.success) setIsDone(true);
    else setServerError(outcome.error);
    setIsSubmitting(false);
  };

  const isPet = variant === "pet";

  if (!NEWSLETTER_ENABLED) return null;

  return (
    <div
      className={cn("flex flex-col max-w-xl text-fg", className)}
      data-testid="newsletter-container"
    >
      <h2 className="title font-black text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-fg">
        {resolvedTitle}
      </h2>

      <p className="body text-fg-muted text-sm sm:text-base mt-2.5 leading-relaxed">
        {resolvedSubtitle}
      </p>
      {!isDone && (
        <p className="text-xs text-fg-muted mt-2 leading-normal">
          {COUPON_TERMS}
        </p>
      )}

      {isDone ? (
        <div
          id={statusId}
          role="status"
          aria-live="polite"
          className="mt-5 p-4 rounded-card bg-border/20 border border-border flex items-start gap-3"
        >
          <CheckCircle2
            className="w-5 h-5 text-product-mint shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-bold text-fg">
              Thank you for subscribing!
            </p>
            <p className="text-xs text-fg-muted">{SIGNUP_RECEIVED}</p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={onSubmit}
          noValidate
          className="mt-5"
          aria-label={resolvedTitle}
        >
          <HoneypotField />
          {widget}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <label htmlFor={inputId} className="sr-only">
                Email address
              </label>
              <input
                id={inputId}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Email address"
                disabled={isSubmitting}
                value={email}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setEmail(value);
                  void start();
                  if (emailTouched) validateEmail(value);
                }}
                onBlur={() => {
                  setEmailTouched(true);
                  validateEmail(email);
                }}
                aria-invalid={emailError ? "true" : "false"}
                aria-describedby={
                  emailError ? errorId : serverError ? errorId : undefined
                }
                className={cn(
                  "w-full min-h-11 h-11 px-5 rounded-full text-sm outline-none transition-colors",
                  "bg-fg/10 text-fg placeholder:text-fg-muted/70",
                  "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                  emailError
                    ? "border border-red-700"
                    : isPet
                      ? "border border-border/60 hover:border-border"
                      : "border border-border hover:border-accent/40"
                )}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting ? "true" : undefined}
              className={cn(
                "inline-flex items-center justify-center gap-2 min-h-11 min-w-[44px] px-6 py-2.5 rounded-full",
                "font-bold text-sm uppercase tracking-wider text-center select-none whitespace-nowrap cursor-pointer",
                "transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                isPet
                  ? "bg-fg text-bg hover:opacity-90 shadow-card"
                  : "bg-gradient-gold text-accent-fg shadow-card hover:brightness-105"
              )}
            >
              {isSubmitting && (
                <Loader2
                  className="w-4 h-4 animate-spin shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{buttonText}</span>
            </button>
          </div>

          {emailError && (
            <p
              id={errorId}
              role="alert"
              className="text-xs text-red-700 font-medium mt-1.5 flex items-center gap-1.5"
            >
              <AlertCircle
                className="w-3.5 h-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{emailError}</span>
            </p>
          )}

          {serverError && !emailError && (
            <p
              id={errorId}
              role="alert"
              className="text-xs text-red-700 font-medium mt-2 flex items-center gap-1.5"
            >
              <AlertCircle
                className="w-3.5 h-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{serverError}</span>
            </p>
          )}

          <ConsentText className="text-[11px] text-fg-muted mt-2.5 pb-4 leading-normal" />
        </form>
      )}
    </div>
  );
}
