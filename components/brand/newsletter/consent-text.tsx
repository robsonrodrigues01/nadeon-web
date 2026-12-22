import React, { Fragment } from "react";
import Link from "next/link";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/forms/newsletter";
import { cn } from "@/lib/utils";

const LINKS: Record<string, string> = {
  Terms: "/legal/terms",
  "Privacy Policy": "/legal/privacy",
};

/** The exact consent wording, with its two documents linked. */
export function ConsentText({ className }: { className?: string }) {
  return (
    // The top padding keeps the link targets off the button above.
    <p className={cn("pt-1.5", className)}>
      {NEWSLETTER_CONSENT_TEXT.split(/(Terms|Privacy Policy)/).map(
        (part, index) =>
          LINKS[part] ? (
            <Link
              key={index}
              href={LINKS[part]}
              // Inline padding gives a 44px target without moving the text.
              className="-mx-2 rounded-sm px-2 py-4 underline underline-offset-2 transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {part}
            </Link>
          ) : (
            <Fragment key={index}>{part}</Fragment>
          )
      )}
    </p>
  );
}
