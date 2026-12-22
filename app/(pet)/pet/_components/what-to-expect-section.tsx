import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import styles from "@/app/(human)/human/_components/what-to-expect.module.css";
import breath from "./what-to-expect-section.module.css";
import { Claim } from "@/components/commerce/product-card/claim";

const steps = [
  {
    timeframe: "Day 1",
    title: "First chew",
    description: "Most dogs take it like a treat.",
  },
  {
    timeframe: "Week 2",
    title: "Daily rhythm",
    description: "Same time, every day.",
  },
  {
    timeframe: "Week 6",
    title: "Check in",
    description: "Watch energy, walks and coat.",
  },
  {
    timeframe: "Week 12",
    title: "Keep it going",
    description: "Talk to your vet about next steps.",
  },
];

export function WhatToExpectSection() {
  return (
    <section
      aria-labelledby="what-to-expect-heading"
      data-theme="dark"
      className="relative isolate overflow-clip bg-bg text-fg"
    >
      <Image
        src="/heroes/pet-sleeping-beagle.webp"
        alt="Beagle asleep on a sofa beside a dish of soft chews and a Still Sharp pack"
        width={1672}
        height={941}
        sizes="(min-width: 48rem) 100vw, 140vw"
        className="h-[78vw] w-full object-cover object-right mask-b-from-78% md:absolute md:inset-x-0 md:top-0 md:-z-20 md:h-auto md:mask-b-from-84%"
      />
      {/* The same photo, cut to the ribs of the dog, so only they rise. */}
      <Image
        src="/heroes/pet-sleeping-beagle.webp"
        alt=""
        width={1672}
        height={941}
        sizes="(min-width: 48rem) 100vw, 140vw"
        className={`${breath.ribs} absolute inset-x-0 top-0 h-[78vw] w-full object-cover object-right md:-z-20 md:h-auto`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-linear-to-t from-bg from-10% via-bg/85 via-22% to-transparent to-31% md:block"
      />
      <div className={`${homeGrid} relative pb-10 md:pb-[2.5vw]`}>
        <div className="flex flex-col items-start gap-4 max-md:-mt-6 md:min-h-[45vw] lg:min-h-[43vw] md:max-w-[34vw] md:justify-center md:gap-[1.4vw]">
          <h2 id="what-to-expect-heading" className={sectionTitle}>
            Good things take a few weeks
          </h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href="/pet/dogs" className={primaryButton}>
              Start today
            </Link>
            <Link
              href="/pet/subscribe"
              className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
            >
              Subscribe &amp; save
            </Link>
          </div>
        </div>
        <ol className={styles.timeline}>
          {steps.map((step) => (
            <li key={step.timeframe} className="relative">
              <span className="font-archivo text-sm font-black uppercase text-accent lg:text-base xl:text-[clamp(1.125rem,.625rem+.6vw,2rem)]">
                {step.timeframe}
              </span>
              <h3 className="mt-1 font-bold lg:text-lg xl:text-[clamp(1.25rem,.625rem+.8vw,2.5rem)]">
                {step.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed xl:text-[clamp(.875rem,.5rem+.5vw,1.75rem)]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[75ch] text-xs leading-relaxed xl:text-[clamp(.875rem,.5rem+.4vw,1.25rem)]">
          <Claim>
            Every dog is different. These statements have not been evaluated by
            the FDA.*
          </Claim>
        </p>
      </div>
    </section>
  );
}
