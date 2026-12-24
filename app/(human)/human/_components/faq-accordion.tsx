"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Minus } from "lucide-react";
import { HUMAN_FAQS, type FaqItem } from "./faqs-data";
import {
  homeGrid,
  outlineButton,
  itemTitle,
  sectionText,
  sectionTitle,
} from "./home-grid";

export type { FaqItem };
export { HUMAN_FAQS };

export interface FaqAccordionProps {
  faqs?: FaqItem[];
  title?: string;
  photo?: { src: string; mobileSrc?: string; alt: string };
}

const HOME_PHOTO = {
  src: "/heroes/faq-prime-window-d.webp",
  mobileSrc: "/heroes/faq-prime-window-m.webp",
  alt: "Man smiling toward a kitchen window with a glass of water in his hand and a jar of Prime on the counter",
};

export function FaqAccordion({
  faqs = HUMAN_FAQS,
  title = "Questions, answered",
  photo = HOME_PHOTO,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section aria-labelledby="faq-title" className="bg-bg-elevated text-fg">
      <div className={`${homeGrid} grid md:grid-cols-[38%_1fr] md:gap-[5vw]`}>
        <picture className="mt-10 block md:my-[3vw] md:self-center">
          {photo.mobileSrc && (
            <source media="(width < 48rem)" srcSet={photo.mobileSrc} />
          )}
          <Image
            src={photo.src}
            alt={photo.alt}
            width={1254}
            height={1254}
            sizes="(min-width: 48rem) 35vw, 90vw"
            className="aspect-[4/5] w-full object-cover md:aspect-square"
          />
        </picture>
        <div className="py-10 md:self-center md:py-[3vw]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 md:mb-[2vw]">
            <h2 id="faq-title" className={sectionTitle}>
              {title}
            </h2>
            <Link href="/faq" className={outlineButton}>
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
                  className="py-3 md:py-[max(.75rem,1vw)]"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="flex min-h-11 w-full items-center justify-between text-left gap-4 focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className={itemTitle}>{faq.question}</span>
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
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className={`${sectionText} grid max-w-prose text-fg-muted transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
                  >
                    <p className="min-h-0 overflow-hidden before:block before:h-4">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
