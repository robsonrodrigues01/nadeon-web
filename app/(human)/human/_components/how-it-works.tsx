import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { homeGrid } from "./home-grid";
import { Claim } from "@/components/commerce/product-card/claim";
import styles from "./how-it-works.module.css";

// The path sits behind the drawings: out of the powder, through the molecule, into the cell.
function EnergyPath({
  className,
  viewBox,
  line,
  strands,
}: {
  className: string;
  viewBox: string;
  line: string;
  strands: string[];
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio="none"
      className={`${styles.path} ${className}`}
    >
      <path d={line} className={styles.haze} />
      <path d={line} className={styles.halo} />
      {strands.map((d) => (
        <path key={d} d={d} className={styles.strand} />
      ))}
      <path d={line} className={styles.line} />
      <path d={strands[0]} className={styles.dust} />
      <path d={line} className={styles.sparks} />
    </svg>
  );
}

export function HowItWorks() {
  const steps = [
    {
      step: "01",
      image: { src: "/heroes/pathway-nmn.webp", width: 400, height: 275 },
      size: "w-[66%]",
      down: {
        line: "M70 14C93 13 97 27 97 48S100 92 50 100",
        strands: [
          "M70 14C88 15 99 30 95 51S96 88 50 100",
          "M70 14C100 11 93 32 98 55S94 96 50 100",
        ],
      },
      title: "NMN",
      description: "You take NMN, the direct building block of NAD⁺.",
    },
    {
      step: "02",
      image: { src: "/heroes/pathway-nad.webp", width: 424, height: 355 },
      size: "w-[62%]",
      down: {
        line: "M50 0C-2 6 3 25 3 48S-2 92 44 100",
        strands: [
          "M50 0C4 8 0 28 5 50S4 88 44 100",
          "M50 0C-6 10 7 30 2 54S6 96 44 100",
        ],
      },
      title: "NAD⁺",
      description:
        "Your cells turn it into NAD⁺, which naturally declines with age.",
    },
    {
      step: "03",
      image: { src: "/heroes/pathway-cell.webp", width: 481, height: 330 },
      size: "w-[76%]",
      title: "Cell energy",
      description: "NAD⁺ supports how your cells make energy every day.*",
      isClaim: true,
    },
  ];

  return (
    <section
      id="how-it-works"
      data-theme="dark"
      aria-labelledby="how-it-works-title"
      className={`${styles.motion} relative scroll-mt-20 overflow-x-clip bg-bg text-fg`}
    >
      <div
        className={`${homeGrid} grid items-center gap-x-4 py-12 md:grid-cols-[1fr_auto] lg:py-16`}
      >
        <div>
          <span className="text-xs font-bold tracking-widest text-accent sm:text-sm">
            HOW IT WORKS
          </span>
          <h2
            id="how-it-works-title"
            className="mt-3 font-archivo text-4xl font-black uppercase leading-none tracking-tight md:text-3xl lg:text-4xl xl:text-[3.25rem]"
          >
            From NMN to cell energy
          </h2>
        </div>
        <Link
          href="/science"
          className="row-start-3 mt-8 inline-flex min-h-11 items-center justify-center gap-2 justify-self-center rounded-full bg-accent px-6 text-sm font-bold uppercase tracking-wide text-accent-fg hover:underline md:col-start-2 md:row-start-1 md:mt-6"
        >
          Read the science <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <div className={`${styles.steps} mt-6 md:col-span-2`}>
          <EnergyPath
            className={styles.across}
            viewBox="0 0 1860 408"
            line="M430 310C560 340 610 130 740 165S880 285 960 215S1130 110 1210 185S1310 285 1430 225"
            strands={[
              "M430 310C590 300 620 170 745 195S890 250 960 215S1140 150 1215 215S1330 260 1430 225",
              "M430 310C540 370 590 95 735 140S870 315 960 215S1120 75 1205 155S1300 310 1430 225",
            ]}
          />
          <ol className="grid gap-8 text-center md:grid-cols-3 md:gap-0">
            {steps.map((s) => (
              <li
                key={s.step}
                className="@container relative mx-auto w-full min-w-0 max-w-sm md:max-w-none"
              >
                <div className={styles.art}>
                  <Image
                    src={s.image.src}
                    width={s.image.width}
                    height={s.image.height}
                    alt=""
                    sizes="(min-width: 48rem) 25vw, 70vw"
                    className={`${styles.object} ${s.size}`}
                  />
                </div>
                {s.down && (
                  <EnergyPath
                    className={styles.down}
                    viewBox="0 0 100 100"
                    {...s.down}
                  />
                )}
                <h3 className="mt-2 font-archivo text-2xl font-black leading-tight lg:text-3xl">
                  <span aria-hidden="true" className="mr-2 text-accent">
                    {s.step}
                  </span>{" "}
                  {s.title}
                </h3>
                <div className="mx-auto mt-3 max-w-xs px-8 md:px-2 text-base leading-relaxed text-fg">
                  {s.isClaim ? (
                    <Claim>{s.description}</Claim>
                  ) : (
                    <p>{s.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <label
        className={`${styles.pause} absolute bottom-2 right-2 size-11 cursor-pointer place-items-center rounded-full text-fg-muted hover:text-fg has-focus-visible:outline-2 has-focus-visible:outline-accent-ui`}
      >
        <input type="checkbox" className="peer sr-only" />
        <span className="sr-only">Pause animation</span>
        <Pause size={16} aria-hidden="true" className="peer-checked:hidden" />
        <Play
          size={16}
          aria-hidden="true"
          className="hidden peer-checked:block"
        />
      </label>
    </section>
  );
}
