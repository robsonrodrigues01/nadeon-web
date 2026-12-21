import React from "react";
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
      description: "Daily use matters more than any single dose.",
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
      aria-labelledby="what-to-expect-title"
      className="w-full border-b border-border bg-bg text-fg py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <span className="inline-block rounded-none bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent border border-border">
            WHAT TO EXPECT
          </span>
          <h2
            id="what-to-expect-title"
            className="mt-4 font-archivo text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-fg"
          >
            Consistency is the formula
          </h2>
        </div>

        <ol className="relative mt-12 grid grid-cols-1 gap-8 border-l-2 border-border pl-6 lg:grid-cols-4 lg:gap-6 lg:border-l-0 lg:border-t-2 lg:pl-0 lg:pt-8">
          {timeline.map((item) => (
            <li key={item.week} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-bg bg-accent lg:-top-[42px] lg:left-0"
              />
              <span className="font-archivo text-xl font-black uppercase text-accent">
                {item.week}
              </span>
              <h3 className="mt-2 font-archivo text-xl font-bold uppercase text-fg">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {item.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <Claim>
            Individual results vary. These statements have not been evaluated by
            the FDA.*
          </Claim>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="#daily-routine"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none bg-accent px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
          >
            Start your routine
          </Link>
          <Link
            href="/human/subscribe"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none border-2 border-border px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
          >
            Subscribe &amp; save 15%
          </Link>
        </div>
      </div>
    </section>
  );
}
