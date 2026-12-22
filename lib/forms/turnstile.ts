/** Thrown when Cloudflare does not vouch for the visitor. Nothing was stored. */
export class NotVerifiedError extends Error {}

const down = (code: string) => {
  console.error("[Turnstile] Cloudflare is down, message not checked", {
    code,
  });
};

const misconfigured = (code: string) => {
  console.error("[Turnstile] Not configured, message refused", { code });
  return new Error("Turnstile is not configured");
};

/**
 * Resolves for a person, and also while Cloudflare is down. Throws
 * NotVerifiedError for a refusal and a plain Error for missing or wrong keys.
 * `action` is the name the widget was given. Call it once per submission: a
 * token works once.
 *
 * Only a network failure, a 5xx or Cloudflare's own `internal-error` counts as
 * down. The visitor controls the token, so whatever else is not a success refuses.
 */
export async function checkTurnstile(
  action: string,
  token = ""
): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  // Without the site key no widget renders, so nobody could ever pass.
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
    throw misconfigured("missing_key");

  let result: { success?: unknown; action?: unknown; "error-codes"?: unknown };
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // A missing token is sent too: an outage also keeps the widget from
        // loading, and only Cloudflare's answer tells that from a robot.
        // 2048 is the documented maximum length.
        body: JSON.stringify({
          secret,
          response: token.length <= 2048 ? token : "",
        }),
        signal: AbortSignal.timeout(5_000),
      }
    );
    if (response.status >= 500) return down(`siteverify_${response.status}`);
    result = response.ok
      ? await response.json()
      : await response.json().catch(() => ({}));
  } catch {
    return down("siteverify_unreachable");
  }

  if (result.success === true) {
    // Cloudflare's public test keys return no action. Refusing them in
    // production also stops a test key from being left there.
    if (process.env.VERCEL_ENV === "production" && result.action !== action)
      throw new NotVerifiedError();
    return;
  }

  const codes = Array.isArray(result["error-codes"])
    ? result["error-codes"]
    : [];
  if (codes.some((code) => /^(missing|invalid)-input-secret$/.test(code)))
    throw misconfigured("wrong_secret");
  if (codes.length > 0 && codes.every((code) => code === "internal-error"))
    return down("siteverify_internal_error");
  throw new NotVerifiedError();
}
