"use client";

import { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { homeGrid } from "./home-grid";

interface Lens {
  /** Center and width of the magnifier, in % of the photo. */
  x: number;
  y: number;
  width: number;
  ratio: number;
  crop: string;
  /** Vertical point of the crop shown when the lens is shorter than it. */
  focus?: number;
}

const crops = [
  { id: "blend", width: 524, height: 354 },
  { id: "testing", width: 550, height: 250 },
  { id: "lot", width: 284, height: 116 },
];

const topics: {
  id: string;
  title: string;
  text: string;
  alt: string;
  lens: Lens;
}[] = [
  {
    id: "dose",
    lens: { x: 52, y: 45, width: 68, crop: "blend", ratio: 2.9, focus: 76 },
    title: "Dose per serving",
    text: "Check the serving size first. BioHack lists 500 mg of NMN per two capsules.",
    alt: "BioHack Supplement Facts showing a dose of 500 mg of NMN per two capsules.",
  },
  {
    id: "testing",
    lens: { x: 50, y: 70, width: 84, crop: "testing", ratio: 550 / 250 },
    title: "Third-party testing",
    text: "Look for a certificate of analysis from an independent lab. Check the lab’s name, test date and results for the batch on your bottle.",
    alt: "BioHack label with the batch field used to identify the matching testing report.",
  },
  {
    id: "lot",
    lens: { x: 42, y: 76, width: 58, crop: "lot", ratio: 284 / 116 },
    title: "Lot number and lab report",
    text: "Find LOT next to the expiration date. When a report is available, match its lot number to the one printed on your bottle.",
    alt: "The LOT and EXP fields on the BioHack label, shown before batch printing.",
  },
  {
    id: "facility",
    lens: {
      x: 48,
      y: 82,
      width: 86,
      crop: "testing",
      ratio: 550 / 134,
      focus: 0,
    },
    title: "Manufacturing facility",
    text: "Read the origin statement separately from the distributor’s address. BioHack lists U.S. manufacturing with globally sourced ingredients.",
    alt: "BioHack’s origin statement and distributor address. The manufacturing facility is not named.",
  },
  {
    id: "blend",
    lens: { x: 50, y: 46, width: 74, crop: "blend", ratio: 524 / 354 },
    title: "Proprietary blends",
    text: "A blend total can hide individual doses. On BioHack, NMN has its own amount and the capsule material is listed under Other Ingredients.",
    alt: "BioHack lists NMN individually rather than as a proprietary blend.",
  },
];

export function LabelComparison() {
  const [active, setActive] = useState<number | null>(0);
  const current = topics[active ?? 0];
  const { lens } = current;

  return (
    <section
      id="label-guide"
      aria-labelledby="label-comparison-title"
      className="scroll-mt-24 border-y border-border bg-bg-elevated text-fg"
    >
      <div className={`${homeGrid} grid md:grid-cols-[53%_47%]`}>
        <div className="self-center py-8 md:pr-8 lg:pr-12 lg:py-12">
          <span className="text-xs font-bold tracking-[0.18em] text-accent-text">
            BUYING NMN?
          </span>
          <h2
            id="label-comparison-title"
            className="mt-2 mb-6 font-archivo text-2xl leading-tight font-black uppercase tracking-tight lg:text-[2.4rem]"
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
                    className="max-w-prose pb-4 pl-9 pr-2 text-sm leading-relaxed lg:pl-14 lg:text-base"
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
        <div className="relative order-first w-full aspect-[897/855] max-h-[56rem] self-center md:order-last">
          <Image
            src="/heroes/biohack-label.webp"
            width={897}
            height={855}
            sizes="(min-width: 48rem) 42.3vw, 90vw"
            alt={active ? "" : topics[0].alt}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <div
            className="absolute -translate-1/2 transition-[left,top,width,height] duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{
              left: `${lens.x}%`,
              top: `${lens.y}%`,
              width: `${lens.width}%`,
              height: `${(lens.width * 897) / 855 / lens.ratio}%`,
            }}
          >
            <span
              aria-hidden="true"
              className="absolute -right-4 -bottom-4 h-2 w-8 md:-right-7 md:-bottom-7 md:h-3.5 md:w-14 rotate-45 rounded-full bg-accent-fg shadow-elevated"
            />
            <div className="absolute inset-0 overflow-hidden rounded-2xl border-4 border-bg-elevated bg-bg-elevated shadow-elevated ring-1 ring-fg/30">
              {crops.map((crop) => (
                <Image
                  key={crop.id}
                  src={`/heroes/biohack-${crop.id}.webp`}
                  width={crop.width}
                  height={crop.height}
                  alt={active && crop.id === lens.crop ? current.alt : ""}
                  sizes="(min-width: 48rem) min(550px, 36vw), min(550px, 76vw)"
                  className={`absolute inset-0 size-full object-cover transition-[opacity,object-position] duration-600 motion-reduce:transition-none ${crop.id === lens.crop ? "" : "opacity-0"}`}
                  style={{ objectPosition: `50% ${lens.focus ?? 50}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
