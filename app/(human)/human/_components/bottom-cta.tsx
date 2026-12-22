"use client";

import React from "react";
import Link from "next/link";
import type { Market } from "@/lib/market";
import { DEFAULT_MARKET, useMarket } from "@/lib/market";
import { formatFreeShippingLabel } from "@/lib/market/shipping";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  rowTitle,
  sectionText,
  sectionTitle,
} from "./home-grid";

export interface BottomCtaProps {
  market?: Market;
}

export function BottomCta({ market: marketProp }: BottomCtaProps = {}) {
  const { market: contextMarket } = useMarket();
  const market = marketProp ?? contextMarket ?? DEFAULT_MARKET;
  const shippingLabel = formatFreeShippingLabel(market, "human");
  const subtext = shippingLabel
    ? `${shippingLabel} · 60-day guarantee · Cancel anytime`
    : "60-day guarantee · Cancel anytime";

  const formulas = [
    { name: "BioHack", sub: "NMN 500 mg", href: "/human/products/biohack" },
    {
      name: "Full Charge",
      sub: "NMN 4-in-1",
      href: "/human/products/full-charge",
    },
    {
      name: "Renew",
      sub: "NAD+ + Resveratrol",
      href: "/human/products/renew",
    },
    { name: "Glow", sub: "Collagen + NMN", href: "/human/products/glow" },
  ];

  return (
    <section
      aria-labelledby="bottom-cta-title"
      data-theme="dark"
      className="bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid gap-10 py-14 md:grid-cols-2 md:items-center md:gap-[6vw] md:py-[max(5rem,7vw)]`}
      >
        <div>
          <h2 id="bottom-cta-title" className={sectionTitle}>
            Start your routine today.
          </h2>
          <p
            className={`${sectionText} mt-5 font-bold text-accent-text md:mt-[2vw]`}
          >
            10% off your first order
          </p>
          <p className={`${sectionText} mt-1 text-fg-muted`}>{subtext}</p>
          <div className="mt-6 flex flex-wrap gap-4 md:mt-[2vw]">
            <Link href="/human/shop" className={primaryButton}>
              Shop all formulas
            </Link>
            <Link href="/human/quiz" className={outlineButton}>
              Take the 60-second quiz
            </Link>
          </div>
        </div>

        <ul className="divide-y divide-fg/25 border-y border-fg/25">
          {formulas.map((f) => (
            <li key={f.name}>
              <Link
                href={f.href}
                className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:py-[max(1.25rem,1.6vw)]"
              >
                <span className={rowTitle}>{f.name}</span>
                <span className={`${sectionText} text-fg-muted`}>{f.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
