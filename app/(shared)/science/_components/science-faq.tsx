"use client";

import React, { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  itemTitle,
  sectionText,
} from "@/app/(human)/human/_components/home-grid";
import { Claim } from "@/components/commerce/product-card/claim";

export interface ScienceFaqItem {
  question: string;
  answer: string;
}

// Acordeão de uma coluna: um item aberto por vez, o primeiro abre por padrão.
export function ScienceFaq({ items }: { items: ScienceFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(
    items.length > 0 ? 0 : null
  );
  const baseId = useId();

  return (
    <ul className="divide-y divide-fg/25 border-y border-fg/25">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const Icon = isOpen ? Minus : Plus;
        const buttonId = `${baseId}-q-${index}`;
        const panelId = `${baseId}-a-${index}`;
        return (
          <li key={item.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left hover:text-accent-text focus-visible:outline-2 focus-visible:outline-accent-ui lg:py-[max(1rem,1.25vw)]"
              >
                <span className={itemTitle}>{item.question}</span>
                <Icon
                  aria-hidden="true"
                  className="size-[clamp(1.5rem,1.6vw,2.5rem)] shrink-0 text-accent-text"
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`${sectionText} max-w-prose pb-5 text-fg-muted`}
              >
                <p>
                  {item.answer.endsWith("*") ? (
                    <Claim>{item.answer}</Claim>
                  ) : (
                    item.answer
                  )}
                </p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
