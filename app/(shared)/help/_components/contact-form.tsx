"use client";

import React, {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { HoneypotField } from "@/components/brand/honeypot-field";
import { SupportEmailLink } from "@/components/brand/support-email-link";
import { useTurnstile } from "@/components/brand/use-turnstile";
import { Button } from "@/components/ui/button";
import { ContactInputSchema } from "@/lib/contracts/forms";
import { TURNSTILE_FIELD } from "@/lib/forms/turnstile-field";
import { sendContactMessage, type ContactState } from "./actions";

interface ContactFormProps {
  topics: readonly string[];
  /** Ask Cloudflare whether the visitor is a robot. */
  robotCheck?: boolean;
}

const initialState: ContactState = { status: "idle" };

const fieldClass =
  "min-h-11 w-full rounded-field border border-border bg-bg px-4 py-3 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function ContactForm({ topics, robotCheck = false }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(
    sendContactMessage,
    initialState
  );
  const turnstile = useTurnstile("contact", robotCheck);
  const [isChecking, startCheck] = useTransition();
  const [clientError, setClientError] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  // Runs once per answer: `state` is a new object even when the status repeats.
  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
    else if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  async function checkAndSend(data: FormData) {
    const token = await turnstile.getToken();
    if (token === null) {
      setClientError(
        "Complete the security check above the button, then send your message again."
      );
      return;
    }
    data.set(TURNSTILE_FIELD, token);
    startTransition(() => formAction(data));
  }

  function validate(event: React.FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = ContactInputSchema.safeParse({
      name: data.get("name"),
      email: data.get("email"),
      topic: data.get("topic"),
      message: data.get("message"),
      orderNumber: data.get("orderNumber") || undefined,
    });
    // React clears a form after its `action` runs, even on error, so dispatch by hand.
    event.preventDefault();
    if (parsed.success) {
      setClientError("");
      setInvalidField("");
      if (robotCheck) startCheck(() => checkAndSend(data));
      else startTransition(() => formAction(data));
      return;
    }

    const field = String(parsed.error.issues[0]?.path[0] ?? "name");
    setInvalidField(field);
    setClientError(
      field === "name"
        ? "Name is required."
        : field === "email"
          ? "Enter a valid email address."
          : field === "topic"
            ? "Choose a topic."
            : "Message is required."
    );
    const invalidControl = form.elements.namedItem(field);
    if (invalidControl instanceof HTMLElement) invalidControl.focus();
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={validate}
      onChange={() => {
        void turnstile.start();
        if (clientError) {
          setClientError("");
          setInvalidField("");
        }
      }}
      noValidate
      className="mt-6 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-name" className="text-sm font-bold text-fg">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          aria-invalid={invalidField === "name"}
          required
          autoComplete="name"
          placeholder="Your name"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-email" className="text-sm font-bold text-fg">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          aria-invalid={invalidField === "email"}
          required
          autoComplete="email"
          placeholder="you@email.com"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-order" className="text-sm font-bold text-fg">
          Order number (optional)
        </label>
        <input
          id="contact-order"
          name="orderNumber"
          type="text"
          autoComplete="off"
          placeholder="e.g. NL-100234"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-topic" className="text-sm font-bold text-fg">
          Topic
        </label>
        <select
          id="contact-topic"
          name="topic"
          required
          aria-invalid={invalidField === "topic"}
          defaultValue=""
          className={fieldClass}
        >
          <option value="" disabled>
            Choose a topic
          </option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className="text-sm font-bold text-fg">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          aria-invalid={invalidField === "message"}
          rows={5}
          placeholder="How can we help?"
          className={`${fieldClass} min-h-32`}
        />
      </div>

      <HoneypotField />

      <div>
        {turnstile.widget}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending || isChecking}
        >
          {isPending || isChecking ? "Sending..." : "Send message"}
        </Button>
      </div>

      <p
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="text-sm text-fg-muted"
      >
        {clientError}
        {!clientError && state.status === "sent" && "Message sent."}
        {!clientError &&
          state.status === "invalid" &&
          "Check the highlighted fields and try again."}
        {!clientError && state.status === "limited" && (
          <>
            Message not sent: we have received too many messages from you in a
            short time. Try again later. You can also email <SupportEmailLink />
          </>
        )}
        {!clientError && state.status === "unverified" && (
          <>
            Message not sent: the security check did not go through. An ad
            blocker, a VPN or your network may be blocking it. Try again. You
            can also email <SupportEmailLink />
          </>
        )}
        {!clientError && state.status === "error" && (
          <>
            Message not sent. Try again. You can also email <SupportEmailLink />
          </>
        )}
      </p>
    </form>
  );
}
