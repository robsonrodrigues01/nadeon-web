/* eslint-disable @typescript-eslint/no-unused-vars */
import { after } from "next/server";
import {
  ContactInputSchema,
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
   * Throws SubmissionRefusedError over the limit.
   */
  async sendContact(
    payload: Guarded<ContactInput>
  ): Promise<FormSubmissionResult> {
    const data = ContactInputSchema.parse(payload);
    const kind = data.topic === "accessibility" ? "accessibility" : "contact";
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

  async sendPrivacyRequest(
    _payload: PrivacyRequestInput
  ): Promise<FormSubmissionResult> {
    throw new Error(NOT_IMPLEMENTED_MSG);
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
