import { FormMailError, sendMail } from "./mail";
import { confirmationMail, digestMail, supportMail } from "./messages";
import { sendSignup } from "./signup";
import {
  claimSubmission,
  listDigest,
  markDelivered,
  markFailed,
  postponeQueue,
  type StoredSubmission,
} from "./store";

async function send(submission: StoredSubmission): Promise<void> {
  if (submission.kind === "newsletter")
    return sendSignup(submission.id, submission.payload);
  const mail =
    submission.kind === "privacy_confirmation"
      ? confirmationMail(submission)
      : submission.kind === "suspicious_digest"
        ? digestMail(await listDigest(submission.id))
        : supportMail(submission);
  await sendMail({ idempotencyKey: submission.id, ...mail });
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
      await send(submission);
    } catch (error) {
      if (!(error instanceof FormMailError)) throw error;
      const { code, permanent, retryAfter } = error;
      console.error("[Forms] Delivery failed", { id, code, permanent });
      if (permanent) await markFailed(id, code);
      else if (retryAfter) await postponeQueue(retryAfter);
      // Signups use an address of their own in Mailyte: a problem there says
      // nothing about the messages, so only a rate limit stops the queue.
      return permanent || (submission.kind === "newsletter" && !retryAfter);
    }
    await markDelivered(submission);
    return true;
  } catch {
    console.error("[Forms] Delivery failed", { id, code: "database_error" });
    return false;
  }
}
