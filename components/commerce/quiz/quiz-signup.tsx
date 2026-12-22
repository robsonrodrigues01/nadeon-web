"use client";

import React, { useId, useState } from "react";
import { Check } from "lucide-react";
import { HoneypotField } from "@/components/brand/honeypot-field";
import { ConsentText } from "@/components/brand/newsletter/consent-text";
import { useSignup } from "@/components/brand/newsletter/use-signup";
import { Button } from "@/components/ui/button";
import {
  COUPON_TERMS,
  SIGNUP_RECEIVED,
  type SignupSource,
} from "@/lib/forms/newsletter";

/** The newsletter offer at the end of a quiz. Render it only with NEWSLETTER_ENABLED. */
export function QuizSignup({
  source,
  eyebrow,
}: {
  source: SignupSource;
  eyebrow?: string;
}) {
  const componentId = useId();
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [emailMessage, setEmailMessage] = useState<React.ReactNode>(null);
  const { signUp, start, widget } = useSignup(source);

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;

    const form = e.currentTarget;
    setEmailStatus("loading");
    const outcome = await signUp(form, email);
    setEmailStatus(outcome.success ? "success" : "error");
    if (!outcome.success) setEmailMessage(outcome.error);
  };

  return (
    <div className="rounded-card border border-border bg-bg p-6 sm:p-8 space-y-4">
      <div>
        {eyebrow && (
          <span className="label text-xs font-bold uppercase tracking-wider text-accent">
            {eyebrow}
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-bold text-fg mt-1">
          Get 10% off your first order
        </h2>
        <p className="text-xs sm:text-sm text-fg-muted mt-1 max-w-xl">
          Join our newsletter and we will email you a code for 10% off your
          first one-time order.
        </p>
        {emailStatus !== "success" && (
          <p className="text-xs text-fg-muted mt-2 max-w-xl">{COUPON_TERMS}</p>
        )}
      </div>

      {emailStatus === "success" ? (
        <div
          role="status"
          className="rounded-field bg-accent/20 border border-accent p-4 text-sm font-bold text-fg flex items-center gap-2"
        >
          <Check className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
          <span>{SIGNUP_RECEIVED}</span>
        </div>
      ) : (
        <form onSubmit={handleEmailSubmit} className="space-y-3">
          <HoneypotField />
          <div>
            {widget}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label htmlFor={`${componentId}-email`} className="sr-only">
                  Email address
                </label>
                <input
                  id={`${componentId}-email`}
                  type="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    void start();
                  }}
                  className="w-full rounded-field border border-border bg-bg-elevated px-4 py-3 text-fg placeholder:text-fg-muted/50 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent min-h-11 text-sm font-medium"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="default"
                disabled={emailStatus === "loading"}
                isLoading={emailStatus === "loading"}
                className="min-h-11 px-6 font-bold cursor-pointer shrink-0"
              >
                <span>Get 10% off</span>
              </Button>
            </div>
          </div>
          {emailStatus === "error" && (
            <p role="alert" className="text-xs text-accent">
              {emailMessage}
            </p>
          )}
          <ConsentText className="text-[11px] text-fg-muted" />
        </form>
      )}
    </div>
  );
}
