import React, { Fragment } from "react";
import Link from "next/link";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/forms/newsletter";

const LINKS: Record<string, string> = {
  Terms: "/legal/terms",
  "Privacy Policy": "/legal/privacy",
};

/** The exact consent wording, with its two documents linked. */
export function ConsentText({ className }: { className?: string }) {
  return (
    <p className={className}>
      {NEWSLETTER_CONSENT_TEXT.split(/(Terms|Privacy Policy)/).map(
        (part, index) =>
          LINKS[part] ? (
            <Link
              key={index}
              href={LINKS[part]}
              className="rounded-sm underline underline-offset-2 transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
