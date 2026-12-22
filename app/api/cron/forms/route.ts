import { timingSafeEqual } from "node:crypto";
import { runFormsQueue } from "@/lib/forms/run";
import { getLiveProviderKeys } from "@/lib/providers";

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

/** Called every 30 minutes by the schedule in vercel.json; see db/README.md. */
export async function GET(request: Request): Promise<Response> {
  // Before launch the schedule already runs, so an unconfigured site stays quiet.
  if (!getLiveProviderKeys().has("forms"))
    return new Response(null, { status: 204 });
  if (!isAuthorized(request))
    return new Response("Unauthorized", { status: 401 });
  if (!process.env.DATABASE_URL) return new Response(null, { status: 204 });

  try {
    await runFormsQueue();
  } catch {
    // The driver's message may quote form content, so it stays out of the log.
    console.error("[Forms] Scheduled run failed", { code: "database_error" });
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
