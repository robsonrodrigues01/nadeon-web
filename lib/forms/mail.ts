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
function recipientFor(address: string): string {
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
}

export async function sendMail(mail: FormMail): Promise<void> {
  const apiKey = process.env.MAILYTE_API_KEY;
  const from = process.env.FORMS_FROM_EMAIL;
  if (!apiKey || !from) throw new FormMailError("not_configured");
  const to = recipientFor(mail.to);

  let response: Response;
  try {
    response = await fetch("https://app.mailyte.com/api/v1/messages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": mail.idempotencyKey,
      },
      body: JSON.stringify({
        to,
        from,
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new FormMailError("mailyte_unreachable");
  }
  if (response.ok) return;
  const { status } = response;
  const retryAfter = response.headers.get("Retry-After") ?? "";
  throw new FormMailError(
    `mailyte_${status}`,
    // 409: the same key is still being processed.
    status >= 400 && status < 500 && ![408, 409, 429].includes(status),
    /^\d{1,7}$/.test(retryAfter) ? Number(retryAfter) : 0
  );
}
