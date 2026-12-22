/** A neutral name: autofill matches words such as "website", "phone" or "company". */
export const HONEYPOT_NAME = "followUp";

/** What a robot typed in the honeypot, or undefined for a person. */
export function readHoneypot(formData: FormData): string | undefined {
  return String(formData.get(HONEYPOT_NAME) ?? "") || undefined;
}
