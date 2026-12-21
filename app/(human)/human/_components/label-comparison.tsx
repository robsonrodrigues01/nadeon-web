"use client";

import { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const topics = [
  {
    id: "dose",
    title: "Dose per serving",
    text: "Check the serving size first. BioHack lists 500 mg of NMN per two capsules.",
    alt: "BioHack Supplement Facts showing a dose of 500 mg of NMN per two capsules.",
  },
  {
    id: "testing",
    title: "Third-party testing",
    text: "Look for a certificate of analysis from an independent lab. Check the lab’s name, test date and results for the batch on your bottle.",
    alt: "BioHack label with the batch field used to identify the matching testing report.",
    size: [550, 250],
  },
  {
    id: "lot",
    title: "Lot number and lab report",
    text: "Find LOT next to the expiration date. When a report is available, match its lot number to the one printed on your bottle.",
    alt: "The LOT and EXP fields on the BioHack label, shown before batch printing.",
    size: [284, 116],
  },
  {
    id: "facility",
    title: "Manufacturing facility",
    text: "Read the origin statement separately from the distributor’s address. BioHack lists U.S. manufacturing with globally sourced ingredients.",
    alt: "BioHack’s origin statement and distributor address. The manufacturing facility is not named.",
    size: [550, 118],
  },
  {
    id: "blend",
    title: "Proprietary blends",
    text: "A blend total can hide individual doses. On BioHack, NMN has its own amount and the capsule material is listed under Other Ingredients.",
    alt: "BioHack lists NMN individually rather than as a proprietary blend.",
    size: [524, 354],
  },
];

export function LabelComparison() {
  const [active, setActive] = useState<number | null>(0);
  const current = topics[active ?? 0];

  return (
    <section
      id="label-guide"
      aria-labelledby="label-comparison-title"
      className="scroll-mt-24 border-y border-border bg-bg-elevated text-fg"
    >
      <div className="mx-auto grid max-w-7xl md:grid-cols-[53%_47%]">
        <div className="px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
          <span className="text-xs font-bold tracking-[0.18em] text-accent-text">
            BUYING NMN?
          </span>
          <h2
            id="label-comparison-title"
            className="mt-2 mb-6 font-archivo text-[min(6.1vw,2.6rem)] leading-tight font-black uppercase tracking-tight md:text-[min(2.95vw,2.4rem)]"
          >
            How to read the label
          </h2>
          <div className="border-b border-fg/25">
            {topics.map(({ id, title, text }, i) => {
              const open = active === i;
              const Icon = open ? Minus : Plus;
              return (
                <div key={id} className="border-t border-fg/25">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`label-${id}`}
                      onClick={() => setActive(open ? null : i)}
                      className="flex min-h-14 w-full cursor-pointer items-center py-3 text-left text-base font-bold hover:text-accent-text lg:text-xl"
                    >
                      <span
                        className="w-9 shrink-0 font-archivo text-accent-text lg:w-14"
                        aria-hidden="true"
                      >
                        0{i + 1}
                      </span>
                      {title}
                      <Icon
                        aria-hidden="true"
                        className="ml-auto size-5 shrink-0"
                      />
                    </button>
                  </h3>
                  <p
                    hidden={!open}
                    id={`label-${id}`}
                    className="pb-4 pl-9 pr-2 text-sm leading-relaxed lg:pl-14 lg:text-base"
                  >
                    {text}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-bold">
            <Link
              href="/lab-results"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-sm uppercase tracking-wide text-accent-fg hover:brightness-105"
            >
              Lab results
            </Link>
            <Link
              href="/human/products/biohack"
              className="inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4 hover:text-accent-text"
            >
              Shop BioHack <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="relative order-first aspect-[1.55] overflow-hidden md:order-last md:aspect-auto">
          <Image
            src="/heroes/biohack-label.webp"
            width={897}
            height={855}
            sizes="(min-width:1280px) 602px, (min-width:768px) 47vw, 100vw"
            alt={current.size ? "" : current.alt}
            className="absolute inset-0 h-full w-full object-cover object-[55%_32%]"
          />
          {current.size && (
            <div className="absolute inset-0 flex items-center justify-center bg-fg/45 px-6 backdrop-blur-sm">
              <Image
                key={current.id}
                src={`/heroes/biohack-${current.id}.webp`}
                width={current.size[0]}
                height={current.size[1]}
                alt={current.alt}
                sizes="(min-width: 1280px) 550px, (min-width: 768px) calc(47vw - 48px), (min-width: 600px) 550px, calc(100vw - 48px)"
                className="max-h-[85%] w-auto max-w-full border-2 border-bg-elevated shadow-elevated"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
