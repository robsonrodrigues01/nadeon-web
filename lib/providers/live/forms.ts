/* eslint-disable @typescript-eslint/no-unused-vars */
import { after } from "next/server";
import {
  ContactInputSchema,
  PrivacyRequestInputSchema,
  type ApplicationInput,
  type ApplicationType,
  type ContactInput,
  type FormSubmissionResult,
  type FormsProvider,
  type PrivacyRequestInput,
} from "@/lib/contracts/forms";
import {
  checkAbuse,
  SubmissionRefusedError,
  type Guarded,
} from "@/lib/forms/guard";
import { deliver } from "@/lib/forms/deliver";
import { newSubmissionId, saveSubmission } from "@/lib/forms/store";
import { checkTurnstile } from "@/lib/forms/turnstile";
import { NOT_IMPLEMENTED_MSG } from "./browser";

export class LiveFormsProvider implements FormsProvider {
  async subscribe(
    _list: string,
    _email: string,
    _consent: boolean
  ): Promise<FormSubmissionResult> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }

  /**
   * Succeeds once the message is stored; delivery runs after the response.
   * Throws SubmissionRefusedError over the limit and NotVerifiedError when the
   * robot check fails. Accessibility reports have no robot check.
   */
  async sendContact(
    payload: Guarded<ContactInput>
  ): Promise<FormSubmissionResult> {
    const data = ContactInputSchema.parse(payload);
    const kind = data.topic === "accessibility" ? "accessibility" : "contact";
    // Before the counter, so a refusal does not use up the person's limit.
    if (kind === "contact") await checkTurnstile(kind, payload.turnstileToken);
    const verdict = await checkAbuse(kind, {
      email: data.email,
      honeypot: payload.honeypot,
    });
    if (verdict === "refuse") throw new SubmissionRefusedError();

    const id = newSubmissionId();
    await saveSubmission({
      id,
      kind,
      payload: data,
      suspicious: verdict === "suspicious",
    });
    after(() => deliver(id));
    return { success: true, id };
  }

  /**
   * Succeeds once the request is stored, whatever the abuse check says. The
   * person's email is a submission of its own, with its own key and retries. A
   * suspicious request sends nothing now: the scheduled run puts it in a digest.
   */
  async sendPrivacyRequest(
    payload: Guarded<PrivacyRequestInput>
  ): Promise<FormSubmissionResult> {
    const data = PrivacyRequestInputSchema.parse(payload);
    const verdict = await checkAbuse("privacy", {
      email: data.email,
      honeypot: payload.honeypot,
    });

    const id = newSubmissionId();
    const request = { id, kind: "privacy", payload: data } as const;
    if (verdict !== "ok") {
      await saveSubmission({ ...request, suspicious: true });
      return { success: true, id };
    }

    const confirmationId = newSubmissionId();
    await saveSubmission(request, {
      id: confirmationId,
      kind: "privacy_confirmation",
      payload: {
        request: id,
        email: data.email,
        requestType: data.requestType,
      },
    });
    after(async () => {
      if (await deliver(id)) await deliver(confirmationId);
    });
    return { success: true, id };
  }

  async sendApplication(
    _type: ApplicationType,
    _payload: ApplicationInput
  ): Promise<FormSubmissionResult> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
  async trackEvent(
    _name: string,
    _email: string | null,
    _properties?: Record<string, unknown>
  ): Promise<{ success: boolean }> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
}
