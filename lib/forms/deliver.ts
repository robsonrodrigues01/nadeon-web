import { SUPPORT_EMAIL } from "@/lib/support";
import { FormMailError, sendMail } from "./mail";
import { claimSubmission, markDelivered, type Submission } from "./store";

function subjectFor({ kind, payload }: Submission): string {
  if (kind === "accessibility") return "[Accessibility] Barrier report";
  // The topic comes from the browser, so keep it to one short line.
  return `[Contact] ${payload.topic.replace(/\s+/g, " ").slice(0, 150)}`;
}

function textFor({ id, payload }: Submission): string {
  return [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Topic: ${payload.topic}`,
    ...(payload.orderNumber ? [`Order number: ${payload.orderNumber}`] : []),
    `Reference: ${id}`,
    "",
    payload.message,
  ].join("\n");
}

/**
 * Delivers one stored submission. Safe to call twice at once: only the caller
 * that claims it sends. Never throws; a failed delivery stays pending.
 */
export async function deliver(id: string): Promise<void> {
  try {
    const submission = await claimSubmission(id);
    if (!submission) return;
    await sendMail({
      idempotencyKey: submission.id,
      to: SUPPORT_EMAIL,
      replyTo: submission.payload.email,
      subject: subjectFor(submission),
      text: textFor(submission),
    });
    await markDelivered(submission);
  } catch (error) {
    console.error("[Forms] Delivery failed", {
      id,
      code: error instanceof FormMailError ? error.code : "database_error",
    });
  }
}
