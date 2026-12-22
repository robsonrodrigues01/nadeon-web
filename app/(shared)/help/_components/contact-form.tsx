"use client";

import React, {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { HoneypotField } from "@/components/brand/honeypot-field";
import { SupportEmailLink } from "@/components/brand/support-email-link";
import { Button } from "@/components/ui/button";
import { ContactInputSchema } from "@/lib/contracts/forms";
import { sendContactMessage, type ContactState } from "./actions";

interface ContactFormProps {
  topics: readonly string[];
}

const initialState: ContactState = { status: "idle" };

const fieldClass =
  "min-h-11 w-full rounded-field border border-border bg-bg px-4 py-3 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function ContactForm({ topics }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(
    sendContactMessage,
    initialState
  );
  const [clientError, setClientError] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (
      !clientError &&
      (state.status === "invalid" ||
        state.status === "limited" ||
        state.status === "error")
    )
      statusRef.current?.focus();
  }, [clientError, state.status]);

  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
  }, [state]);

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
      startTransition(() => formAction(data));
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

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Sending..." : "Send message"}
      </Button>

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
        {!clientError && state.status === "error" && (
          <>
            Message not sent. Try again. You can also email <SupportEmailLink />
          </>
        )}
      </p>
    </form>
  );
}
