import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import {
  EnergyPath,
  PauseMotion,
} from "@/app/(human)/human/_components/energy-path";
import styles from "@/app/(human)/human/_components/energy-path.module.css";
import { Claim } from "@/components/commerce/product-card/claim";

const pillars = [
  {
    title: "NAD+ drops with age",
    description:
      "Dogs make less NAD+ as they get older, the same way people do.",
    image: { src: "/heroes/pet-pathway-nad.webp", width: 463, height: 417 },
    size: "w-[58%]",
    down: {
      line: "M74 0C96 2 97 22 97 45S98 90 50 100",
      strands: [
        "M74 0C92 4 99 24 95 48S94 86 50 100",
        "M74 0C102 0 94 28 98 52S92 96 50 100",
      ],
    },
  },
  {
    title: "NMN in every chew",
    description: "Each chew carries NMN, the direct building block of NAD+.*",
    image: { src: "/heroes/pet-pathway-chew.webp", width: 331, height: 326 },
    size: "w-[52%]",
    // Ends below the box, on the smallest chew of the next drawing.
    down: {
      line: "M50 0C0 4 4 25 4 52S4 114 16 117",
      strands: [
        "M50 0C6 6 1 28 6 54S6 108 16 117",
        "M50 0C-4 8 8 30 3 56S0 116 16 117",
      ],
    },
  },
  {
    title: "Dose by weight",
    description: "From 1 chew under 20 lbs to 4 chews over 90 lbs.",
    image: { src: "/heroes/pet-pathway-dose.webp", width: 511, height: 311 },
    size: "w-[80%]",
  },
];

export function WhyNmnSection() {
  return (
    <section
      aria-labelledby="why-nmn-heading"
      data-theme="dark"
      className={`${styles.motion} relative overflow-x-clip bg-bg text-fg`}
    >
      <div className={`${homeGrid} py-12 md:py-[max(3.5rem,4.6vw)]`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="why-nmn-heading" className={sectionTitle}>
            Why NMN for pets?
          </h2>
          <Link href="/science" className={primaryButton}>
            Read the science
          </Link>
        </div>
        <div className={`${styles.steps} mt-4`}>
          <EnergyPath
            className={styles.across}
            viewBox="0 0 1860 408"
            line="M455 195C560 150 640 130 730 190S880 260 930 230S1060 130 1150 190S1250 330 1339 316S1450 255 1541 207S1640 165 1696 150"
            strands={[
              "M455 195C570 175 650 160 735 210S885 250 930 230S1070 165 1155 220S1260 325 1339 316S1470 275 1541 207S1660 185 1696 150",
              "M455 195C545 115 630 95 725 165S875 275 930 230S1050 95 1145 155S1240 335 1339 316S1430 235 1541 207S1620 145 1696 150",
            ]}
          />
          <ul className="grid gap-8 text-center md:grid-cols-3 md:gap-0">
            {pillars.map((pillar) => (
              <li
                key={pillar.title}
                className="@container relative mx-auto w-full min-w-0 max-w-sm md:max-w-none"
              >
                <div className={styles.art}>
                  <Image
                    src={pillar.image.src}
                    alt=""
                    width={pillar.image.width}
                    height={pillar.image.height}
                    sizes="(min-width: 48rem) 27vw, 70vw"
                    className={`${styles.object} ${pillar.size}`}
                  />
                </div>
                {pillar.down && (
                  <EnergyPath
                    className={styles.down}
                    viewBox="0 0 100 100"
                    {...pillar.down}
                  />
                )}
                <h3 className="font-archivo text-[clamp(1.125rem,.8rem+.7vw,2rem)] font-black leading-tight tracking-tight">
                  {pillar.title}
                </h3>
                <p
                  className={`${sectionText} mx-auto mt-2 max-w-[28ch] px-6 md:px-0`}
                >
                  <Claim>{pillar.description}</Claim>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <PauseMotion />
    </section>
  );
}
