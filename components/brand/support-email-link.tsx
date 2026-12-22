import { SUPPORT_EMAIL } from "@/lib/support";

export function SupportEmailLink() {
  return (
    <a
      href={`mailto:${SUPPORT_EMAIL}`}
      className="inline-flex min-h-11 items-center rounded-sm font-bold text-fg underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {SUPPORT_EMAIL}
    </a>
  );
}
