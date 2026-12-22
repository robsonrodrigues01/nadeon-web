import { SUPPORT_EMAIL } from "@/lib/support";

export function SupportEmailLink() {
  return (
    <a
      href={`mailto:${SUPPORT_EMAIL}`}
      // Inline padding gives a 44px target without loosening the line it sits in.
      className="rounded-sm py-3.5 font-bold text-fg underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {SUPPORT_EMAIL}
    </a>
  );
}
