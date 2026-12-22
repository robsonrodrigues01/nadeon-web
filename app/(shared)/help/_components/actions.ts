"use server";

import { formsProvider, accountProvider } from "@/lib/providers";
import { ContactInputSchema, type ContactInput } from "@/lib/contracts/forms";
import { SubmissionRefusedError, type Guarded } from "@/lib/forms/guard";
import { readHoneypot } from "@/lib/forms/honeypot";
import { NotVerifiedError } from "@/lib/forms/turnstile";
import { readTurnstileToken } from "@/lib/forms/turnstile-field";
import { TrackOrderSchema } from "@/app/(shared)/track/_components/schema";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid" }
  | { status: "limited" }
  | { status: "unverified" }
  | { status: "error" };

export type TrackState =
  | { status: "idle" }
  | { status: "invalid" }
  | { status: "not_found" }
  | {
      status: "found";
      orderNumber: string;
      fulfillmentStatus: string;
      trackingNumber?: string;
      trackingUrl?: string;
      itemCount: number;
    }
  | { status: "error" };

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData
): Promise<ContactState> {
  const parsed = ContactInputSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    orderNumber: formData.get("orderNumber") || undefined,
  });
  // The provider reads this topic as an accessibility report, which is never
  // refused. The form does not offer it, so only a forged request sends it here.
  if (!parsed.success || parsed.data.topic === "accessibility") {
    return { status: "invalid" };
  }

  try {
    const message: Guarded<ContactInput> = {
      ...parsed.data,
      honeypot: readHoneypot(formData),
      turnstileToken: readTurnstileToken(formData),
    };
    const result = await formsProvider.sendContact(message);
    return result.success ? { status: "sent" } : { status: "error" };
  } catch (error) {
    if (error instanceof SubmissionRefusedError) return { status: "limited" };
    if (error instanceof NotVerifiedError) return { status: "unverified" };
    console.error("[Contact] Submission failed", { code: "provider_error" });
    return { status: "error" };
  }
}

export async function lookupOrder(
  _previous: TrackState,
  formData: FormData
): Promise<TrackState> {
  const parsed = TrackOrderSchema.safeParse({
    orderNumber: formData.get("orderNumber"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { status: "invalid" };
  }

  try {
    const order = await accountProvider.lookupGuestOrder(
      parsed.data.orderNumber,
      parsed.data.email
    );
    if (!order) {
      return { status: "not_found" };
    }
    return {
      status: "found",
      orderNumber: order.orderNumber,
      fulfillmentStatus: order.fulfillmentStatus,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
      itemCount: order.items.length,
    };
  } catch {
    return { status: "error" };
  }
}
