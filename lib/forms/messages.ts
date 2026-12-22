import { isOptOut, type PrivacyRequestType } from "@/lib/contracts/forms";
import { SUPPORT_EMAIL } from "@/lib/support";
import type { FormMail } from "./mail";
import {
  PRIVACY_CONFIRMATION_DAYS,
  privacyDays,
  privacyDueDate,
} from "./privacy";
import { PRIVACY_MAIL_HTML } from "./privacy-mail";
import type { StoredForm, StoredSubmission } from "./store";

type Mail = Omit<FormMail, "idempotencyKey">;

const REQUEST_NAMES: Record<PrivacyRequestType, string> = {
  access: "Access",
  delete: "Delete",
  correct: "Correct",
  opt_out: "Opt-out",
  do_not_sell: "Do not sell",
};

/** Text from the browser that must stay on one short line. */
function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").slice(0, 150);
}

function subjectFor(form: StoredForm): string {
  const { id, kind, payload, suspicious, created_at } = form;
  if (kind === "privacy") {
    const due = privacyDueDate(payload.requestType, created_at).iso;
    return `[PRIVACY] ${REQUEST_NAMES[payload.requestType]} request ${id}, due ${due}`;
  }
  if (kind === "accessibility") return "[Accessibility] Barrier report";
  return `[Contact] ${suspicious ? "[Suspicious] " : ""}${oneLine(payload.topic)}`;
}

function textFor({ id, kind, payload, created_at }: StoredForm): string {
  if (kind !== "privacy")
    return [
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Topic: ${payload.topic}`,
      ...(payload.orderNumber ? [`Order number: ${payload.orderNumber}`] : []),
      `Reference: ${id}`,
      "",
      payload.message,
    ].join("\n");

  const { requestType, email, firstName, lastName, state, details } = payload;
  const name = [firstName, lastName].filter(Boolean).join(" ");
  return [
    `Request: ${REQUEST_NAMES[requestType]}`,
    `Reference: ${id}`,
    `Received: ${created_at.toISOString()}`,
    `Complete by: ${privacyDueDate(requestType, created_at).iso}`,
    `Email: ${email}`,
    ...(name ? [`Name: ${oneLine(name)}`] : []),
    ...(state ? [`State: ${oneLine(state)}`] : []),
    isOptOut(requestType)
      ? "Identity: do not ask the person to verify it."
      : "Identity: verify it before completing the request.",
    ...(details ? ["", details] : []),
  ].join("\n");
}

const HOW_TO_COMPLETE =
  "When a privacy request is done, mark it as complete in the database: db/README.md explains how.";

/** One stored form, to support. */
export function supportMail(form: StoredForm): Mail {
  return {
    to: SUPPORT_EMAIL,
    replyTo: form.payload.email,
    subject: subjectFor(form),
    text:
      form.kind === "privacy"
        ? [
            textFor(form),
            "",
            "The person gets an automatic email with the reference and the date.",
            HOW_TO_COMPLETE,
          ].join("\n")
        : textFor(form),
  };
}

/**
 * To the address typed in the privacy form, which may belong to someone else:
 * fixed text, reference and date only, never anything the form was sent with.
 * Proposed legal copy, waiting for the lawyer's review: docs/legal-do-not-sell-proposta.md
 */
export function confirmationMail({
  payload: { email, request, requestType },
  created_at,
}: Extract<StoredSubmission, { kind: "privacy_confirmation" }>): Mail {
  const due = privacyDueDate(requestType, created_at).words;
  const nextStep = isOptOut(requestType)
    ? "You do not need to verify your identity or do anything else."
    : "We may email you to verify your identity before we complete it.";
  const values: Record<string, string> = {
    request: REQUEST_NAMES[requestType],
    reference: request,
    due,
    days: String(privacyDays(requestType)),
    next_step: nextStep,
  };
  return {
    to: email,
    replyTo: SUPPORT_EMAIL,
    subject: `We received your privacy request ${request}`,
    text: [
      "We received your privacy request.",
      "",
      `Request: ${REQUEST_NAMES[requestType]}`,
      `Reference: ${request}`,
      `We will complete it by: ${due} (within ${privacyDays(requestType)} days)`,
      "",
      nextStep,
      "",
      "Questions, or did not send this request? Reply to this email.",
      "",
      "Nadeon Labs",
    ].join("\n"),
    html: PRIVACY_MAIL_HTML.replace(
      /{{ (\w+) }}/g,
      (_, key: string) => values[key]
    ),
  };
}

/** Every suspicious request of one digest, oldest first, in one email to support. */
export function digestMail(forms: StoredForm[]): Mail {
  const count = `${forms.length} suspicious submission${forms.length === 1 ? "" : "s"}`;
  const [next] = forms
    .filter((form) => form.kind === "privacy")
    .map(({ id, payload, created_at }) => ({
      id,
      due: privacyDueDate(payload.requestType, created_at).iso,
    }))
    .sort((a, b) => a.due.localeCompare(b.due));
  return {
    to: SUPPORT_EMAIL,
    subject: next
      ? `[PRIVACY] ${count}, first due ${next.due} (${next.id})`
      : `[Accessibility] ${count}`,
    text: [
      "A robot may have sent these, but real people can be among them. Privacy deadlines count as usual.",
      `Nobody got an automatic email. Write to each real person within ${PRIVACY_CONFIRMATION_DAYS} business days, at the address in the request: a reply to this email does not reach them.`,
      HOW_TO_COMPLETE,
      ...forms.flatMap((form) => {
        const text = textFor(form);
        return [
          "",
          subjectFor(form),
          // Quoted, so a form cannot pretend to be another entry.
          text.slice(0, 3000).replace(/^/gm, "> "),
          ...(text.length > 3000
            ? ["(cut here, the rest is in the database)"]
            : []),
        ];
      }),
    ].join("\n"),
  };
}
