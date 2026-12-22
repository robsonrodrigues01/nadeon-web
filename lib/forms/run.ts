import { SUPPORT_EMAIL } from "@/lib/support";
import { deliver } from "./deliver";
import { canSendMail, FormMailError, sendMail } from "./mail";
import {
  claimUnreportedFailures,
  createSuspiciousDigest,
  deleteExpired,
  listDueSubmissions,
  markReported,
  newSubmissionId,
  postponeQueue,
  purgeCounters,
  type Queue,
} from "./store";

/** One email to support listing what failed for good. References only, no form content. */
async function reportFailures(): Promise<void> {
  const failures = await claimUnreportedFailures();
  if (failures.length === 0) return;
  const count = `${failures.length} submission${failures.length === 1 ? "" : "s"}`;
  try {
    await sendMail({
      idempotencyKey: newSubmissionId(),
      to: SUPPORT_EMAIL,
      subject: `[Forms alert] ${count} not delivered`,
      text: [
        `${count} could not be delivered and will not be retried.`,
        "The content is stored in the form_submissions table, under these references:",
        "",
        ...failures.map(
          ({ id, kind, failure_code }) => `${id} (${kind}): ${failure_code}`
        ),
        "",
        "db/README.md explains how to read, resend or close each one.",
      ].join("\n"),
    });
  } catch (error) {
    if (!(error instanceof FormMailError)) throw error;
    console.error("[Forms] Failure alert not sent", { code: error.code });
    if (error.retryAfter) await postponeQueue("mail", error.retryAfter);
    return;
  }
  await markReported(failures.map(({ id }) => id));
}

async function deliverDue(queue: Queue): Promise<void> {
  for (const id of await listDueSubmissions(queue)) {
    if (!(await deliver(id))) return;
  }
}

/** The scheduled run: expire, group the suspicious ones, retry, report. Safe to overlap with another run. */
export async function runFormsQueue(): Promise<void> {
  await deleteExpired();
  try {
    await purgeCounters();
  } catch {
    console.error("[Forms] Counter failed", { code: "purge_failed" });
  }
  if (!canSendMail()) return;
  await createSuspiciousDigest(newSubmissionId());
  // Side by side, so trouble in Mailyte cannot stop or delay Shopify, nor the
  // other way around.
  await Promise.all([deliverDue("mail"), deliverDue("newsletter")]);
  await reportFailures();
}
