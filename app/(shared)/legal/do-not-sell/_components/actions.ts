"use server";

import { formsProvider } from "@/lib/providers";
import { z } from "zod";
import {
  PrivacyRequestInputSchema,
  type PrivacyRequestInput,
  type PrivacyRequestType,
} from "@/lib/contracts/forms";
import type { Guarded } from "@/lib/forms/guard";
import { readHoneypot } from "@/lib/forms/honeypot";

const OptOutFormSchema = z.object({
  email: z.string().trim().email(),
  firstName: z.string().trim().max(100).optional(),
  lastName: z.string().trim().max(100).optional(),
  requestType: z.literal("do_not_sell"),
  state: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
  requestorType: z.enum(["consumer", "agent"]).optional(),
  correctionDetails: z.string().trim().max(2000).optional(),
});

/** An opt-out needs only the email. The other requests need everything else too. */
const PrivacyFormSchema = z.discriminatedUnion("requestType", [
  OptOutFormSchema,
  OptOutFormSchema.extend({
    requestType: z.enum(["access", "delete", "correct"]),
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    state: z.string().trim().min(1).max(100),
    confirmAccuracy: z.literal("on"),
  }),
]);

const PRIVACY_FORM_FIELDS = [
  "email",
  "firstName",
  "lastName",
  "requestType",
  "state",
  "phone",
  "requestorType",
  "correctionDetails",
  "confirmAccuracy",
] as const;

export type PrivacyFormState =
  | { status: "idle" }
  | {
      status: "success";
      id: string;
      email: string;
      requestType: PrivacyRequestType;
    }
  | { status: "invalid"; error?: string }
  | { status: "error"; error?: string };

export async function submitPrivacyRequest(
  _previousState: PrivacyFormState,
  formData: FormData
): Promise<PrivacyFormState> {
  if (PRIVACY_FORM_FIELDS.some((field) => formData.getAll(field).length > 1)) {
    return { status: "invalid" };
  }

  const rawValues = Object.fromEntries(
    PRIVACY_FORM_FIELDS.map((field) => [
      field,
      formData.get(field) ?? undefined,
    ])
  );
  const form = PrivacyFormSchema.safeParse(rawValues);
  if (!form.success) {
    return rawValues.confirmAccuracy === "on" ||
      rawValues.requestType === "do_not_sell"
      ? { status: "invalid" }
      : {
          status: "invalid",
          error: "Please confirm that the information provided is accurate.",
        };
  }

  const { email, firstName, lastName, requestType, state } = form.data;
  const { phone, requestorType, correctionDetails } = form.data;
  const details = [
    state && `State: ${state}`,
    phone && `Phone: ${phone}`,
    requestorType && `Requestor: ${requestorType}`,
    correctionDetails && `Correction: ${correctionDetails}`,
  ]
    .filter(Boolean)
    .join(" | ");

  const parsed = PrivacyRequestInputSchema.safeParse({
    email,
    firstName: firstName || undefined,
    lastName: lastName || undefined,
    state: state || undefined,
    requestType,
    details: details || undefined,
  });
  if (!parsed.success) {
    return { status: "invalid" };
  }

  try {
    const request: Guarded<PrivacyRequestInput> = {
      ...parsed.data,
      honeypot: readHoneypot(formData),
    };
    const result = await formsProvider.sendPrivacyRequest(request);
    if (!result.success) {
      console.error("[PrivacyRequest] Provider rejected submission", {
        code: "provider_rejected",
      });
      return {
        status: "error",
        error: "Unable to submit request. Please try again.",
      };
    }
    return {
      status: "success",
      id: result.id,
      email: parsed.data.email,
      requestType: parsed.data.requestType,
    };
  } catch {
    console.error("[PrivacyRequest] Submission failed", {
      code: "provider_error",
    });
    return {
      status: "error",
      error: "Unable to submit request. Please try again.",
    };
  }
}
