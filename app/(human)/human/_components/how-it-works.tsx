import React from "react";
import Link from "next/link";
import { Claim } from "@/components/commerce/product-card/claim";

export function HowItWorks() {
  const steps = [
    {
      step: "1",
      title: "NMN",
      description: "You take NMN, the direct building block of NAD⁺.",
    },
    {
      step: "2",
      title: "NAD⁺",
      description:
        "Your cells turn it into NAD⁺, which naturally declines with age.",
    },
    {
      step: "3",
      title: "Cell energy",
      description: "NAD⁺ supports how your cells make energy every day.*",
      isClaim: true,
    },
  ];

  return (
    <section
      aria-labelledby="how-it-works-title"
      className="w-full border-b border-border bg-bg text-fg py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent border border-border">
            HOW IT WORKS
          </span>
          <h2
            id="how-it-works-title"
            className="mt-4 font-archivo text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-fg"
          >
            From NMN to cell energy
          </h2>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
          {steps.map((s, i) => (
            <li
              key={s.step}
              className="relative flex flex-col items-center text-center"
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-14 right-[calc(50%+4.5rem)] hidden h-px w-[calc(100%-9rem)] bg-border sm:block"
                />
              )}
              <div
                data-theme="dark"
                className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-accent-border bg-bg shadow-card"
              >
                <h3 className="px-2 font-archivo text-xl font-black leading-tight text-accent">
                  {s.title}
                </h3>
              </div>
              <div className="mt-5 max-w-xs text-sm leading-relaxed text-fg-muted sm:text-base">
                {s.isClaim ? (
                  <Claim>{s.description}</Claim>
                ) : (
                  <p>{s.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 text-center">
          <Link
            href="/science"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-border px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
          >
            Read the science
          </Link>
        </div>
      </div>
    </section>
  );
}
