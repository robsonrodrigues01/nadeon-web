import { SUPPORT_EMAIL } from "@/lib/support";
import { FormMailError, sendMail } from "./mail";
import { sendSignup } from "./signup";
import {
  claimSubmission,
  markDelivered,
  markFailed,
  postponeQueue,
  type Submission,
} from "./store";

type Message = Exclude<Submission, { kind: "newsletter" }>;

function subjectFor({ kind, payload }: Message): string {
  if (kind === "accessibility") return "[Accessibility] Barrier report";
  // The topic comes from the browser, so keep it to one short line.
  return `[Contact] ${payload.topic.replace(/\s+/g, " ").slice(0, 150)}`;
}

function textFor({ id, payload }: Message): string {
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
 * that claims it sends. Never throws; a temporary failure stays pending.
 * Returns false when the rest of the queue should wait for the next run.
 */
export async function deliver(id: string): Promise<boolean> {
  try {
    const submission = await claimSubmission(id);
    if (!submission) return true;
    try {
      if (submission.kind === "newsletter")
        await sendSignup(id, submission.payload);
      else
        await sendMail({
          idempotencyKey: submission.id,
          to: SUPPORT_EMAIL,
          replyTo: submission.payload.email,
          subject: subjectFor(submission),
          text: textFor(submission),
        });
    } catch (error) {
      if (!(error instanceof FormMailError)) throw error;
      const { code, permanent, retryAfter } = error;
      console.error("[Forms] Delivery failed", { id, code, permanent });
      if (permanent) await markFailed(id, code);
      else if (retryAfter) await postponeQueue(retryAfter);
      return permanent;
    }
    await markDelivered(submission);
    return true;
  } catch {
    console.error("[Forms] Delivery failed", { id, code: "database_error" });
    return false;
  }
}
