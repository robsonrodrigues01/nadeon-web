import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { countSubmission, purgeCounters } from "./store";

type Verdict = "ok" | "suspicious" | "refuse";

interface Rule {
  /** Submissions one connection may send in 10 minutes. */
  perConnection: number;
  /** Submissions one email address may send in 24 hours. */
  perAddress?: number;
  onExcess: Verdict;
  onHoneypot: Verdict;
}

/** Each form counts on its own. Starting values, to adjust with real use. */
const RULES = {
  contact: {
    perConnection: 5,
    perAddress: 3,
    onExcess: "refuse",
    onHoneypot: "suspicious",
  },
  accessibility: {
    perConnection: 10,
    onExcess: "suspicious",
    onHoneypot: "suspicious",
  },
  newsletter: {
    perConnection: 5,
    perAddress: 3,
    onExcess: "refuse",
    onHoneypot: "refuse",
  },
  // A legal right: always stored, never refused. The address limit keeps the
  // automatic confirmation from flooding someone else's inbox.
  privacy: {
    perConnection: 10,
    perAddress: 3,
    onExcess: "suspicious",
    onHoneypot: "suspicious",
  },
} satisfies Record<string, Rule>;

export type RobotChecks = { honeypot?: string; turnstileToken?: string };

/** A form payload plus the robot checks; only the live provider reads them. */
export type Guarded<T> = T & RobotChecks;

/** Thrown when a form refuses a submission. Nothing was stored. */
export class SubmissionRefusedError extends Error {}

function logFailure(code: string) {
  console.error("[Forms] Counter failed", { code });
}

/**
 * CRON_SECRET keys the hash because it lives outside the database: a leaked
 * copy of the table would otherwise reveal the addresses behind the hashes.
 */
function counterKey(...parts: string[]): string {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error("No key for the counter hashes");
  return createHmac("sha256", secret)
    .update(["forms-counter", ...parts].join(":"))
    .digest("hex");
}

async function isOverLimit(form: string, rule: Rule, email: string) {
  // Cloudflare overwrites this header, so the visitor cannot choose its value.
  // It only appends to x-forwarded-for, which the visitor can start:
  // https://developers.cloudflare.com/fundamentals/reference/http-headers/
  const ip = (await headers()).get("cf-connecting-ip");
  if (!ip) logFailure("no_connection_address");
  else if (
    !(await countSubmission(counterKey(form, "ip", ip), rule.perConnection, 10))
  )
    return true;

  return (
    rule.perAddress !== undefined &&
    !(await countSubmission(
      counterKey(form, "email", email.trim().toLowerCase()),
      rule.perAddress,
      24 * 60
    ))
  );
}

/**
 * Counts one submission and says what to do with it. Call it once per valid
 * submission, before storing. A broken counter never blocks a person.
 */
export async function checkAbuse(
  form: keyof typeof RULES,
  { email, honeypot }: { email: string; honeypot?: string }
): Promise<Verdict> {
  const rule: Rule = RULES[form];
  const verdict = honeypot ? rule.onHoneypot : "ok";
  if (verdict === "refuse") return verdict;

  try {
    const over = await isOverLimit(form, rule, email);
    after(() => purgeCounters().catch(() => logFailure("purge_failed")));
    return over ? rule.onExcess : verdict;
  } catch {
    logFailure("counter_unavailable");
    return verdict;
  }
}
