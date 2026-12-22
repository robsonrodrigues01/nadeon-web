/** Where a form sends the Turnstile token. Safe to import in the browser. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

export function readTurnstileToken(formData: FormData): string | undefined {
  return String(formData.get(TURNSTILE_FIELD) ?? "") || undefined;
}
