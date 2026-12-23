import Image from "next/image";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import path from "@/app/(human)/human/_components/energy-path.module.css";
import { Claim } from "@/components/commerce/product-card/claim";

// Each line starts on the drawing and ends at the middle of its text row.
const ROLES = [
  {
    title: "Energy metabolism",
    body: "NAD+ helps your cells turn the food you eat into usable energy inside the mitochondria.*",
    line: "M72 26C82 20 88 16.7 100 16.7",
  },
  {
    title: "Cellular maintenance",
    body: "Enzymes involved in normal cellular upkeep, including DNA maintenance, use NAD+ as fuel.*",
    line: "M60 47C76 47 84 50 100 50",
  },
  {
    title: "Sirtuin activity",
    body: "Sirtuins are proteins studied in healthy aging research. They need NAD+ to work.*",
    line: "M36 62C52 84 76 83.3 100 83.3",
  },
];

export function WhatNadDoes() {
  return (
    <section aria-labelledby="nad-does" className="bg-bg text-fg">
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-text lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
          What NAD+ does
        </p>
        <h2 id="nad-does" className={`${sectionTitle} mt-3`}>
          A coenzyme with a big job
        </h2>
        <div className="mt-8 lg:mt-[2vw] lg:grid lg:grid-cols-[11fr_9fr]">
          <div className="relative grid content-center">
            <div className={`${path.art} after:opacity-35`}>
              <Image
                src="/science/cell.webp"
                alt="Cutaway drawing of a mitochondrion, with its folded inner membrane"
                width={1202}
                height={825}
                sizes="(min-width: 64rem) 46vw, 90vw"
                className={`${path.object} w-[92%] md:max-lg:w-3/4`}
              />
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 z-10 hidden size-full overflow-visible fill-none lg:block [&_path]:[stroke-linecap:round] [&_path]:[vector-effect:non-scaling-stroke]"
            >
              {ROLES.map(({ title, line }) => (
                <g key={title}>
                  <path d={line} strokeWidth="6" className="stroke-bg" />
                  <path d={line} strokeWidth="2" className="stroke-accent-ui" />
                  <path
                    d={`${line.split("C")[0]}h0`}
                    strokeWidth="18"
                    className="stroke-bg"
                  />
                  <path
                    d={`${line.split("C")[0]}h0`}
                    strokeWidth="10"
                    className="stroke-accent-ui"
                  />
                </g>
              ))}
            </svg>
          </div>
          <ul className="mt-6 divide-y divide-fg/25 md:max-lg:grid md:max-lg:grid-cols-3 md:max-lg:gap-6 md:max-lg:divide-y-0 lg:mt-0 lg:grid lg:auto-rows-fr lg:divide-y-0 lg:pl-[1.5vw]">
            {ROLES.map(({ title, body }) => (
              <li
                key={title}
                className="py-5 md:max-lg:py-0 lg:flex lg:flex-col lg:justify-center lg:py-3"
              >
                <h3 className={itemTitle}>{title}</h3>
                <p
                  className={`${sectionText} mt-1.5 max-w-[46ch] text-fg-muted`}
                >
                  <Claim>{body}</Claim>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
