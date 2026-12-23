import Image from "next/image";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import {
  EnergyPath,
  PauseMotion,
} from "@/app/(human)/human/_components/energy-path";
import path from "@/app/(human)/human/_components/energy-path.module.css";
import { Claim } from "@/components/commerce/product-card/claim";
import styles from "./nmn-pathway.module.css";

// Step 2 has no drawing: the thread opens into several routes there, because
// how NMN gets into cells is still being studied.
const ACROSS_END = "S1450 100 1562 105S1760 235 1860 240S2020 180 2170 205";
const ACROSS = [204, 48, 126, 282, 360].map(
  (y) => `M500 300C600 330 720 ${y} 930 ${y}S1180 225 1290 190${ACROSS_END}`
);
// On phones the same routes cross step 2 from top right to bottom left.
const ROUTES = [50, 14, 32, 68, 86];
const IN = ROUTES.map(
  (x) => `M70 14C93 13 97 27 97 48V70C97 85 ${x + 4} 84 ${x} 100`
);
const OUT = ROUTES.map(
  (x) => `M${x} 0C${x - 4} 16 2 15 2 32V56C2 78 20 90 52 87`
);

const STEPS = [
  {
    title: "You take it",
    body: "NMN (nicotinamide mononucleotide) is a compound related to vitamin B3, taken as a capsule or powder.",
    image: { src: "/heroes/pathway-nmn.webp", width: 400, height: 275 },
    size: "w-[66%]",
    down: { line: IN[0], strands: IN.slice(1) },
  },
  {
    title: "Your body takes it in",
    body: "Your body can convert NMN into related forms of vitamin B3 before cells take it up, and researchers are still studying the exact route.",
    down: { line: OUT[0], strands: OUT.slice(1) },
  },
  {
    title: "One enzyme step",
    body: "Inside cells, enzymes called NMNAT join NMN to a building block from ATP. That single step makes NAD+.",
    image: { src: "/science/nad-molecule.svg", width: 601, height: 331 },
    size: "w-[96%]",
    // Colors of the two halves in the drawing.
    halves: [
      { name: "From ATP", dot: "bg-accent" },
      { name: "NMN", dot: "bg-fg" },
    ],
    down: {
      line: "M86 2C95 6 97 20 97 36S100 92 50 100",
      strands: [
        "M86 2C92 10 99 24 95 42S96 88 50 100",
        "M86 2C99 2 94 26 98 46S94 96 50 100",
      ],
    },
  },
  {
    title: "Cells put it to work",
    body: "NAD+ supports energy metabolism and normal cellular upkeep.*",
    image: { src: "/heroes/pathway-cell.webp", width: 481, height: 330 },
    size: "w-[76%]",
    isClaim: true,
  },
];

export function NmnPathway() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="nmn-pathway"
      className={`${path.motion} relative overflow-x-clip bg-bg text-fg`}
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-text lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
          How NMN becomes NAD+
        </p>
        <h2 id="nmn-pathway" className={`${sectionTitle} mt-3`}>
          From capsule to coenzyme
        </h2>
        <div className={`${path.steps} ${styles.steps} mt-8 lg:mt-[2.5vw]`}>
          <EnergyPath
            className={`${path.across} ${styles.across}`}
            viewBox="0 0 2480 408"
            line={ACROSS[0]}
            strands={ACROSS.slice(1)}
          />
          <ol className="grid gap-8 text-center md:grid-cols-4 md:gap-0">
            {STEPS.map(
              ({ title, body, image, size, halves, down, isClaim }, index) => (
                <li
                  key={title}
                  className="@container relative mx-auto w-full min-w-0 max-w-sm md:max-w-none"
                >
                  {image ? (
                    <div className={path.art}>
                      <Image
                        src={image.src}
                        width={image.width}
                        height={image.height}
                        alt=""
                        sizes="(min-width: 48rem) 20vw, 70vw"
                        className={`${path.object} ${styles.object} ${size}`}
                      />
                      {halves && (
                        <ul className="absolute left-[53%] top-[56%] z-[2] -translate-x-1/2 text-left text-xs font-bold leading-normal md:max-lg:hidden xl:text-[clamp(.75rem,.25rem+.6vw,1.25rem)]">
                          {halves.map(({ name, dot }) => (
                            <li key={name} className="whitespace-nowrap">
                              <span
                                aria-hidden="true"
                                className={`mr-1.5 inline-block size-[.6em] rounded-full ${dot}`}
                              />
                              {name}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-[620/408]" />
                  )}
                  {down && (
                    <EnergyPath
                      className={path.down}
                      viewBox="0 0 100 100"
                      {...down}
                    />
                  )}
                  <h3 className="mt-2 text-balance px-2 font-archivo text-[1.375rem] font-black leading-tight md:text-lg lg:text-[clamp(1.125rem,.375rem+1.15vw,2.5rem)]">
                    <span aria-hidden="true" className="mr-2 text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-xs px-6 text-base leading-relaxed md:max-w-[34ch] md:px-3 md:text-sm lg:text-[clamp(.9375rem,.625rem+.5vw,1.75rem)]">
                    {isClaim ? <Claim>{body}</Claim> : body}
                  </p>
                </li>
              )
            )}
          </ol>
        </div>
        <div className="mt-12 grid gap-3 border-t border-fg/25 pt-8 md:mt-[4vw] md:grid-cols-[2fr_3fr] md:gap-[4vw] md:pt-[2.5vw]">
          <h3 className={`${itemTitle} text-balance`}>
            Why NMN and not just vitamin B3?
          </h3>
          <p className={`${sectionText} max-w-[65ch]`}>
            Inside the cell, NMN sits one step away from NAD+ in the pathway
            used to recycle it, often called the salvage pathway. Studies have
            not shown that taking NMN works better than every other form of B3.
          </p>
        </div>
      </div>
      <PauseMotion />
    </section>
  );
}
