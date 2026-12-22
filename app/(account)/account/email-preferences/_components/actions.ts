"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { accountProvider, emailPreferencesProvider } from "@/lib/providers";
import type { EmailPreferences } from "@/lib/contracts/email-preferences";

export type EmailPreferencesActionState = {
  status: "idle" | "success" | "invalid" | "error";
  intent?: "save" | "unsubscribe" | "resubscribe";
  message?: string;
  preferences?: EmailPreferences;
};

const IntentSchema = z.enum(["save", "unsubscribe", "resubscribe"]);
const ConfirmFormSchema = z.object({ confirm: z.literal("yes") }).strict();

async function getOwner() {
  const session = await accountProvider.getSession();
  if (!session) return null;
  const customer = await accountProvider.getCustomer();
  return customer && customer.id === session.customerId ? customer : null;
}

function failed(
  status: "invalid" | "error",
  intent?: EmailPreferencesActionState["intent"]
): EmailPreferencesActionState {
  return {
    status,
    intent,
    message:
      "We could not save your change, so nothing is different yet. Please try again.",
  };
}

async function savePreferencesAction(
  _previous: EmailPreferencesActionState,
  formData: FormData
): Promise<EmailPreferencesActionState> {
  try {
    const owner = await getOwner();
    if (!owner) return failed("error", "save");
    const current = await emailPreferencesProvider.getPreferences();
    if (current.unsubscribedAll) return failed("error", "save");

    const preferences = await emailPreferencesProvider.savePreferences({
      topics: {
        humanNews: formData.has("humanNews"),
        petNews: formData.has("petNews"),
        // Shopify has no other topics and no digest.
        subscriptionReminders: false,
        journal: false,
        offers: false,
      },
      frequency: null,
    });
    revalidatePath("/account/email-preferences");
    return {
      status: "success",
      intent: "save",
      message: "Your preferences are saved.",
      preferences,
    };
  } catch {
    return failed("error", "save");
  }
}

async function unsubscribeAction(
  _previous: EmailPreferencesActionState,
  formData: FormData
): Promise<EmailPreferencesActionState> {
  const parsed = ConfirmFormSchema.safeParse({
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return failed("invalid", "unsubscribe");

  try {
    const owner = await getOwner();
    if (!owner) return failed("error", "unsubscribe");

    const preferences = await emailPreferencesProvider.unsubscribe();
    revalidatePath("/account/email-preferences");
    return { status: "success", intent: "unsubscribe", preferences };
  } catch {
    return failed("error", "unsubscribe");
  }
}

async function resubscribeAction(
  _previous: EmailPreferencesActionState,
  formData: FormData
): Promise<EmailPreferencesActionState> {
  const parsed = ConfirmFormSchema.safeParse({
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return failed("invalid", "resubscribe");

  try {
    const owner = await getOwner();
    if (!owner) return failed("error", "resubscribe");

    const preferences = await emailPreferencesProvider.resubscribe();
    revalidatePath("/account/email-preferences");
    return { status: "success", intent: "resubscribe", preferences };
  } catch {
    return failed("error", "resubscribe");
  }
}

export async function emailPreferencesAction(
  previous: EmailPreferencesActionState,
  formData: FormData
): Promise<EmailPreferencesActionState> {
  const parsed = IntentSchema.safeParse(formData.get("intent"));
  if (!parsed.success) return failed("invalid");
  if (!NEWSLETTER_ENABLED) return failed("error", parsed.data);

  if (parsed.data === "save") return savePreferencesAction(previous, formData);
  if (parsed.data === "unsubscribe")
    return unsubscribeAction(previous, formData);
  return resubscribeAction(previous, formData);
}
