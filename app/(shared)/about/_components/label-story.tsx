import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import styles from "./about.module.css";

const NOTES = [
  {
    title: "The exact dose",
    text: "BioHack lists 500 mg of NMN per two capsules, on the front and in the facts panel.",
  },
  {
    title: "Nothing hidden in a blend",
    text: "Every active has its own amount. Here, the capsule is the only other ingredient.",
  },
  {
    title: "A lot number on every jar",
    text: "We make small lots in our own lab, then number and date each one.",
  },
];

// The label art is cropped before the panel that prints the street address.
export function LabelStory() {
  return (
    <section
      aria-labelledby="about-label"
      className="overflow-clip bg-bg-elevated text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <div className="grid gap-5 md:grid-cols-[42%_50%] md:items-end md:justify-between">
          <h2 id="about-label" className={sectionTitle}>
            Made by people who read labels
          </h2>
          <p className={`${sectionText} max-w-[60ch] text-fg-muted`}>
            We started Nadeon Labs after years of buying NMN with vague labels
            and no way to check what was inside. So we built the thing we
            wanted: a small lab that makes clean formulas, writes the exact dose
            on every label and numbers every lot.
          </p>
        </div>

        <div className={styles.figure}>
          <div className={styles.label}>
            <Image
              src="/heroes/about-label.webp"
              alt="BioHack label: 500 mg of NMN per two capsules, 30 servings, other ingredients hypromellose"
              width={1809}
              height={1464}
              sizes="(min-width: 64rem) 56vw, 186vw"
              className="h-auto w-full"
            />
            <span aria-hidden="true" className={styles.dose} />
            <span aria-hidden="true" className={styles.other} />
          </div>
          <Image
            src="/heroes/about-lot.webp"
            alt="LOT and EXP fields on the BioHack label, shown before printing"
            width={224}
            height={138}
            sizes="(min-width: 64rem) 14vw, 40vw"
            className={styles.lot}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 100 50.2"
            className={styles.leaders}
          >
            <path pathLength="1" d="M0 1H34L41 13.3" />
            <path pathLength="1" d="M0 17.4H35L40.2 19.3" />
            <path pathLength="1" d="M0 34H36" />
          </svg>
          <ul className={styles.notes}>
            {NOTES.map(({ title, text }) => (
              <li key={title}>
                <h3 className={itemTitle}>{title}</h3>
                <p className={`${sectionText} mt-1 text-fg-muted`}>{text}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* The home page links here for the guarantee. */}
        <p
          id="about-why"
          className={`${sectionText} mt-10 flex scroll-mt-32 items-center gap-4 md:mt-[4vw]`}
        >
          <ShieldCheck
            aria-hidden="true"
            strokeWidth={1.25}
            className="size-10 shrink-0 text-accent-border lg:size-[3.5vw]"
          />
          <span>
            <strong>60-day guarantee.</strong> Not for you? We refund the first
            order.
          </span>
        </p>
      </div>
    </section>
  );
}
