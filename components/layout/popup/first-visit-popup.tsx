"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useId,
  useCallback,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Image from "next/image";
import { X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useConsent, readCookie, writeCookie } from "@/lib/consent";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { HoneypotField } from "@/components/brand/honeypot-field";
import { ConsentText } from "@/components/brand/newsletter/consent-text";
import { newsletterSchema } from "@/components/brand/newsletter/schema";
import { useSignup } from "@/components/brand/newsletter/use-signup";
import { COUPON_TERMS, SIGNUP_RECEIVED } from "@/lib/forms/newsletter";
import { cn } from "@/lib/utils";
import { FIRST_VISIT_POPUP_COOKIE_NAME } from "./constants";

export { FIRST_VISIT_POPUP_COOKIE_NAME } from "./constants";

export type PopupVariant = "human" | "pet";

export interface FirstVisitPopupProps {
  /**
   * Brand line variant: "human" (dark/gold) or "pet" (warm light/clean).
   * @default "human"
   */
  variant?: PopupVariant;

  /**
   * Explicit control over open state.
   */
  isOpen?: boolean;

  /**
   * Force open for previews and test environments.
   */
  forceOpen?: boolean;

  /**
   * Render inline for dev kit and documentation cards without a fixed overlay.
   */
  inline?: boolean;

  /**
   * Callback fired when popup is closed/dismissed.
   */
  onDismiss?: () => void;

  /**
   * Alias for onDismiss.
   */
  onClose?: () => void;

  /**
   * Callback fired on successful newsletter signup.
   */
  onSuccess?: (email: string) => void;

  /**
   * Custom cookie name override for testing/isolation.
   */
  cookieName?: string;

  returnFocusRef?: RefObject<HTMLElement | null>;

  /**
   * Additional wrapper class names.
   */
  className?: string;
}

const emptySubscribe = () => () => {};

export function FirstVisitPopup({
  variant = "human",
  isOpen,
  forceOpen = false,
  inline = false,
  onDismiss,
  onClose,
  onSuccess,
  cookieName = FIRST_VISIT_POPUP_COOKIE_NAME,
  returnFocusRef,
  className = "",
}: FirstVisitPopupProps) {
  const { isBannerOpen, record } = useConsent();

  // SSR-safe, React 19 external store checks
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const cookieDismissed = useSyncExternalStore(
    emptySubscribe,
    () => Boolean(readCookie(cookieName)),
    () => false
  );

  const [userDismissed, setUserDismissed] = useState(false);

  const [email, setEmail] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<ReactNode>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;
  const inputId = `${idPrefix}-email`;
  const errorId = `${idPrefix}-error`;

  // Consent is resolved when the user has made an explicit choice and banner is closed
  const isConsentResolved = Boolean(record?.explicit) && !isBannerOpen;

  const isVisible =
    NEWSLETTER_ENABLED &&
    (isOpen !== undefined
      ? isOpen
      : forceOpen
        ? !userDismissed
        : isClient &&
          // Signing up writes the cookie too: stay open to show the confirmation.
          (isSubscribed || !cookieDismissed) &&
          !userDismissed &&
          isConsentResolved);

  const isPet = variant === "pet";
  const { signUp, start, widget } = useSignup(
    isPet ? "pet-popup" : "human-popup"
  );
  const kicker = isPet ? "WELCOME TO NADEON PET" : "WELCOME TO NADEON";
  const subtitle = isPet
    ? "Join the pack for new science, pet longevity launches and members-only offers. No spam."
    : "Join the list for new science, launches and members-only offers. No spam.";

  const handleDismiss = useCallback(() => {
    setUserDismissed(true);
    writeCookie(cookieName, "dismissed", 365);
    onDismiss?.();
    onClose?.();
  }, [cookieName, onDismiss, onClose]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInputError(null);
    setServerError(null);

    const validation = newsletterSchema.safeParse({ email });
    if (!validation.success) {
      const firstIssue = validation.error.issues[0]?.message;
      setInputError(firstIssue || "Please enter a valid email address");
      return;
    }

    const form = e.currentTarget;
    setIsSubmitting(true);
    const outcome = await signUp(form, validation.data.email);
    setIsSubmitting(false);
    if (outcome.success) {
      setIsSubscribed(true);
      writeCookie(cookieName, "subscribed", 365);
      onSuccess?.(validation.data.email);
      return;
    }
    setServerError(outcome.error);
    // The field was disabled while sending, which dropped the focus out of the dialog.
    if (!outcome.needsCheck)
      requestAnimationFrame(() => emailInputRef.current?.focus());
  };

  // Keyboard navigation & Focus trapping
  useEffect(() => {
    if (!isVisible || inline) return;

    previousActiveElement.current =
      returnFocusRef?.current ?? (document.activeElement as HTMLElement);

    const modalEl = modalRef.current;
    if (!modalEl) return;

    const focusableSelectors =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    // Focus the email input or first focusable
    const focusables =
      modalEl.querySelectorAll<HTMLElement>(focusableSelectors);
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    } else if (focusables.length > 0) {
      focusables[0].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleDismiss();
        return;
      }

      if (e.key === "Tab") {
        const currentFocusables =
          modalEl.querySelectorAll<HTMLElement>(focusableSelectors);
        if (currentFocusables.length === 0) return;

        const first = currentFocusables[0];
        const last = currentFocusables[currentFocusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const returnFocus = previousActiveElement.current;
      if (returnFocus?.isConnected && returnFocus !== document.body) {
        returnFocus.focus();
      } else {
        document.getElementById("main-content")?.focus();
      }
    };
  }, [isVisible, inline, handleDismiss, returnFocusRef]);

  if (!isVisible) return null;

  const content = (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal={inline ? undefined : "true"}
      aria-labelledby={titleId}
      aria-describedby={descId}
      data-theme={variant}
      className={cn(
        "relative w-full max-w-3xl overflow-hidden rounded-none border border-accent/30 bg-bg-elevated text-fg shadow-elevated",
        "flex flex-col md:flex-row transition-all duration-200",
        "max-md:max-w-[360px]",
        className
      )}
    >
      {/* Left / Top Visual Column */}
      <div
        className={cn(
          "relative flex items-center justify-center p-6 md:p-8 shrink-0 overflow-hidden",
          "w-full md:h-auto md:w-[320px]",
          "aspect-square max-md:max-h-[360px] bg-bg-elevated border-b md:border-b-0 md:border-r border-border"
        )}
        aria-hidden="true"
      >
        <Image
          src={
            isPet
              ? "/heroes/welcome-pet.webp"
              : "/heroes/welcome-travertine.webp"
          }
          alt=""
          fill
          sizes="(min-width: 768px) 320px, 100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Right Column: Content & Form */}
      <div className="relative flex-1 p-6 sm:p-8 md:p-10 flex flex-col justify-between">
        {/* Close Button: Meets min 44x44px clickable target */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close dialog"
          className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-fg hover:bg-fg/10 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div>
          {/* Kicker Preheader */}
          <span className="text-xs font-bold tracking-[0.14em] uppercase text-accent-text">
            {kicker}
          </span>

          {/* Dialog Title */}
          <h2
            id={titleId}
            className="title text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-fg mt-2 leading-[0.98]"
          >
            <span className="text-accent-text">10% off</span>
            <br />
            your first order
          </h2>

          {/* Description */}
          <p
            id={descId}
            className="body text-xs sm:text-sm text-fg-muted mt-3 leading-relaxed"
          >
            {subtitle}
          </p>
          {!isSubscribed && (
            <p className="text-xs text-fg-muted mt-2 leading-normal">
              {COUPON_TERMS}
            </p>
          )}
        </div>

        {/* State A: Submission Form / State B: Confirmation */}
        {isSubscribed ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 p-5 rounded-card bg-border/20 border border-border flex items-start gap-3.5"
          >
            <CheckCircle2
              className="w-5 h-5 text-accent shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-bold text-fg">
                Thank you for subscribing!
              </p>
              <p className="text-xs text-fg-muted leading-relaxed">
                {SIGNUP_RECEIVED}
              </p>
              <button
                type="button"
                // The form, and the focus with it, is gone: keep the focus in the dialog.
                autoFocus
                onClick={handleDismiss}
                className="mt-2 text-xs font-bold text-accent underline underline-offset-4 hover:opacity-80 min-h-[44px] inline-flex items-center"
              >
                Continue shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5">
            <div className="flex flex-col gap-3">
              <div>
                <label htmlFor={inputId} className="sr-only">
                  Email address
                </label>
                <input
                  ref={emailInputRef}
                  id={inputId}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    void start();
                    if (inputError) setInputError(null);
                  }}
                  autoComplete="email"
                  placeholder="Email address"
                  disabled={isSubmitting}
                  aria-invalid={inputError ? "true" : "false"}
                  aria-describedby={
                    inputError ? errorId : serverError ? errorId : undefined
                  }
                  className={cn(
                    "w-full min-h-[44px] h-11 px-5 rounded-full text-sm outline-none transition-colors",
                    "bg-fg/10 text-fg placeholder:text-fg-muted/70",
                    "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                    inputError
                      ? "border border-red-700"
                      : "border border-border hover:border-accent/50"
                  )}
                />
              </div>

              <HoneypotField />

              {/* Submit Button */}
              <div>
                {widget}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting ? "true" : undefined}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 min-h-[44px] h-12 w-full px-6 rounded-full",
                    "font-bold text-sm uppercase tracking-wider text-center select-none cursor-pointer",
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
                  <span>Get 10% off</span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {(inputError || serverError) && (
              <p
                id={errorId}
                role="alert"
                className="text-xs text-red-700 font-medium mt-2 flex items-center gap-1.5"
              >
                <AlertCircle
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{inputError || serverError}</span>
              </p>
            )}

            <ConsentText className="text-[11px] text-fg-muted mt-3 text-center leading-normal" />

            {/* "No thanks" action */}
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={handleDismiss}
                className="inline-flex min-h-[44px] items-center justify-center text-xs font-bold underline underline-offset-4 text-fg-muted hover:text-fg transition-colors cursor-pointer"
              >
                No thanks
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  if (inline) {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center-safe justify-center p-4 bg-bg-elevated/75 backdrop-blur-xs overflow-y-auto animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      {content}
    </div>
  );
}
