"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Minus } from "lucide-react";
import { HUMAN_FAQS, type FaqItem } from "./faqs-data";
import {
  homeGrid,
  outlineButton,
  rowTitle,
  sectionText,
  sectionTitle,
} from "./home-grid";

export type { FaqItem };
export { HUMAN_FAQS };

export interface FaqAccordionProps {
  faqs?: FaqItem[];
}

export function FaqAccordion({ faqs = HUMAN_FAQS }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      aria-labelledby="faq-title"
      className="border-b border-border bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid gap-8 py-14 md:grid-cols-[2fr_3fr] md:items-start md:gap-[6vw] md:py-[max(5rem,6vw)]`}
      >
        <div>
          <h2 id="faq-title" className={sectionTitle}>
            Questions, answered
          </h2>
          <Link href="/faq" className={`${outlineButton} mt-6 md:mt-[2vw]`}>
            All FAQs
          </Link>
        </div>

        <div className="divide-y divide-fg/25 border-y border-fg/25">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-btn-${index}`;

            return (
              <div
                key={faq.question}
                className="py-5 md:py-[max(1.25rem,1.6vw)]"
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                  className="flex min-h-11 w-full items-center justify-between text-left gap-4 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className={rowTitle}>{faq.question}</span>
                  <span className="shrink-0 text-accent-text">
                    {isOpen ? (
                      <Minus
                        className="size-[clamp(1.5rem,1.6vw,2.5rem)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus
                        className="size-[clamp(1.5rem,1.6vw,2.5rem)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="sr-only">
                      {isOpen ? "Collapse question" : "Expand question"}
                    </span>
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`${sectionText} mt-4 max-w-prose text-fg-muted`}
                  >
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
