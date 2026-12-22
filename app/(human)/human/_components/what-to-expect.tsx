import Image from "next/image";
import { homeGrid } from "./home-grid";
import { ArrowUpRight } from "lucide-react";
import styles from "./what-to-expect.module.css";
import Link from "next/link";
import { Claim } from "@/components/commerce/product-card/claim";

export function WhatToExpect() {
  const timeline = [
    {
      week: "Week 1",
      title: "Build the habit",
      description: "Take it at the same time each day.",
    },
    {
      week: "Week 4",
      title: "Stay consistent",
      description: "Keep the routine going, even on busy days.",
    },
    {
      week: "Week 8",
      title: "Check in",
      description: "Notice your energy, focus and routine.",
    },
    {
      week: "Week 12",
      title: "Make it yours",
      description: "Keep going or adjust with your doctor.",
    },
  ];

  return (
    <section
      id="what-to-expect"
      data-theme="dark"
      aria-labelledby="what-to-expect-title"
      className="relative isolate scroll-mt-20 overflow-clip bg-bg text-fg"
    >
      <Image
        src="/heroes/morning-routine.webp"
        alt=""
        width={1839}
        height={855}
        sizes="100vw"
        className={styles.photo}
      />
      <div className={`${homeGrid} pb-8 md:pb-[3%]`}>
        <div className="relative md:min-h-[34vw] md:max-w-[34vw] md:pt-[4vw]">
          <span className="text-xs font-bold tracking-widest text-accent lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
            WHAT TO EXPECT
          </span>
          <h2
            id="what-to-expect-title"
            className="mt-2 font-archivo text-[clamp(1.5rem,1rem+4vw,2.75rem)] font-black uppercase leading-none tracking-tight md:text-[clamp(1.625rem,0.625rem+2.5vw,5rem)]"
          >
            Consistency is <br />
            the formula
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-bold md:mt-[2.5vw] xl:text-[clamp(1rem,.625rem+.5vw,1.75rem)]">
            <Link
              href="#daily-routine"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 uppercase tracking-wide text-accent-fg hover:brightness-105 xl:px-[1.75em] xl:py-[.6em]"
            >
              Start your routine
            </Link>
            <Link
              href="/human/subscribe"
              className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-accent"
            >
              Subscribe &amp; save 15%{" "}
              <ArrowUpRight className="size-[1em]" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ol className={styles.timeline}>
          {timeline.map((item) => (
            <li key={item.week} className="relative">
              <span className="font-archivo text-sm font-black uppercase lg:text-base xl:text-[clamp(1.125rem,.625rem+.6vw,2rem)]">
                {item.week}
              </span>
              <h3 className="mt-1 font-bold lg:text-lg xl:text-[clamp(1.25rem,.625rem+.8vw,2.5rem)]">
                {item.title}
              </h3>
              <p className="mt-1 max-w-[34ch] text-sm leading-relaxed xl:text-[clamp(.875rem,.5rem+.5vw,1.75rem)]">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[75ch] text-xs leading-relaxed lg:mt-8 xl:text-[clamp(.875rem,.5rem+.4vw,1.25rem)]">
          <Claim>
            Individual results vary. These statements have not been evaluated by
            the FDA.*
          </Claim>
        </p>
      </div>
    </section>
  );
}
