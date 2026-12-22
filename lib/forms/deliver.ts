import { FormMailError, sendMail } from "./mail";
import { confirmationMail, digestMail, supportMail } from "./messages";
import {
  claimSubmission,
  listDigest,
  markDelivered,
  markFailed,
  postponeQueue,
  type StoredSubmission,
} from "./store";

async function mailFor(submission: StoredSubmission) {
  if (submission.kind === "privacy_confirmation")
    return confirmationMail(submission);
  if (submission.kind === "suspicious_digest")
    return digestMail(await listDigest(submission.id));
  return supportMail(submission);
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
    const mail = await mailFor(submission);
    try {
      await sendMail({ idempotencyKey: submission.id, ...mail });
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
