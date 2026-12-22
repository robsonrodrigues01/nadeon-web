/** `code` is safe to log: it never carries form content or a provider message. */
export class FormMailError extends Error {
  constructor(
    readonly code: string,
    /** Repeating the same request cannot work. */
    readonly permanent = false,
    /** Seconds Mailyte asked to wait. */
    readonly retryAfter = 0
  ) {
    super(code);
  }
}

/** False while a key is missing: the queue then waits instead of failing. */
export function canSendMail(): boolean {
  const { MAILYTE_API_KEY, FORMS_FROM_EMAIL, FORMS_TEST_RECIPIENT } =
    process.env;
  return Boolean(
    MAILYTE_API_KEY &&
    FORMS_FROM_EMAIL &&
    (process.env.VERCEL_ENV === "production" || FORMS_TEST_RECIPIENT)
  );
}

/** Outside production every message goes to the test inbox, or nowhere. */
export function recipientFor(address: string): string {
  if (process.env.VERCEL_ENV === "production") return address;
  const testInbox = process.env.FORMS_TEST_RECIPIENT;
  if (!testInbox) throw new FormMailError("no_test_recipient");
  return testInbox;
}

export interface FormMail {
  /** `<app>-<ULID>`: the same on every retry, and never shared by two messages. */
  idempotencyKey: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
}

/** One POST to Mailyte. Throws only when no answer came back. */
export async function postToMailyte(
  path: string,
  idempotencyKey: string,
  body: Record<string, unknown>
): Promise<Response> {
  const apiKey = process.env.MAILYTE_API_KEY;
  if (!apiKey) throw new FormMailError("not_configured");
  try {
    return await fetch(`https://app.mailyte.com/api/v1/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new FormMailError("mailyte_unreachable");
  }
}

export function mailyteError({ status, headers }: Response): FormMailError {
  const retryAfter = headers.get("Retry-After") ?? "";
  return new FormMailError(
    `mailyte_${status}`,
    // 409: the same key is still being processed.
    status >= 400 && status < 500 && ![408, 409, 429].includes(status),
    /^\d{1,7}$/.test(retryAfter) ? Number(retryAfter) : 0
  );
}

export async function sendMail(mail: FormMail): Promise<void> {
  const from = process.env.FORMS_FROM_EMAIL;
  if (!from) throw new FormMailError("not_configured");
  const response = await postToMailyte("messages", mail.idempotencyKey, {
    to: recipientFor(mail.to),
    from,
    reply_to: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
  if (!response.ok) throw mailyteError(response);
}
