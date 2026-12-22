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
  type RobotChecks,
} from "@/lib/forms/guard";
import { SignupSchema } from "@/lib/forms/newsletter";
import { deliver } from "@/lib/forms/deliver";
import { isShopifyAdminConfigured } from "@/lib/forms/shopify";
import { newSubmissionId, saveSubmission } from "@/lib/forms/store";
import { checkTurnstile } from "@/lib/forms/turnstile";
import { NOT_IMPLEMENTED_MSG } from "./browser";

export class LiveFormsProvider implements FormsProvider {
  /**
   * Succeeds once the signup is stored; Shopify is asked after the response.
   * Takes only a SignupSource, so no other list can enter through here. Throws
   * like sendContact.
   */
  async subscribe(
    source: string,
    email: string,
    consent: boolean,
    checks: RobotChecks = {}
  ): Promise<FormSubmissionResult> {
    const payload = SignupSchema.parse({ source, email });
    if (!consent) throw new Error("Consent is required to subscribe");
    if (!isShopifyAdminConfigured()) {
      console.error("[Newsletter] Not configured, signup refused", {
        code: "shopify_not_configured",
      });
      throw new Error("The Shopify Admin API is not configured");
    }
    await checkTurnstile("newsletter", checks.turnstileToken);
    const verdict = await checkAbuse("newsletter", {
      email: payload.email,
      honeypot: checks.honeypot,
    });
    if (verdict !== "ok") throw new SubmissionRefusedError();

    const id = newSubmissionId();
    await saveSubmission({ id, kind: "newsletter", payload });
    after(() => deliver(id));
    return { success: true, id };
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
