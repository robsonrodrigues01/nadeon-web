"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Market } from "@/lib/market";
import { DEFAULT_MARKET, useMarket } from "@/lib/market";
import { formatFreeShippingLabel } from "@/lib/market/shipping";
import {
  homeGrid,
  itemTitle,
  outlineButton,
  primaryButton,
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
    { name: "BioHack", sub: "NMN 500 mg", slug: "biohack", size: [700, 1359] },
    {
      name: "Full Charge",
      sub: "NMN 4-in-1",
      slug: "full-charge",
      size: [623, 1252],
    },
    {
      name: "Renew",
      sub: "NAD+ + Resveratrol",
      slug: "renew",
      size: [623, 1252],
    },
    { name: "Glow", sub: "Collagen + NMN", slug: "glow", size: [700, 738] },
  ];

  return (
    <section
      aria-labelledby="bottom-cta-title"
      data-theme="dark"
      className="bg-bg text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5vw)]`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2 id="bottom-cta-title" className={sectionTitle}>
              Start your routine today.
            </h2>
            <p className={`${sectionText} mt-4 font-bold text-accent-text`}>
              10% off your first order
            </p>
            <p className={`${sectionText} text-fg-muted`}>{subtext}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/human/shop" className={primaryButton}>
              Shop all formulas
            </Link>
            <Link href="/human/quiz" className={outlineButton}>
              Take the 60-second quiz
            </Link>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-y-8 md:mt-[3vw] md:grid-cols-4">
          {formulas.map(({ name, sub, slug, size }) => (
            <li key={slug}>
              <Link
                href={`/human/products/${slug}`}
                className="group block text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <span className="flex h-52 items-end justify-center border-b-2 border-accent md:h-[24vw]">
                  <Image
                    src={`/products/${slug}.webp`}
                    alt=""
                    width={size[0]}
                    height={size[1]}
                    sizes="(min-width: 48rem) 20vw, 40vw"
                    className={`w-auto max-w-[85%] translate-y-[3.5%] object-contain object-bottom ${
                      slug === "glow" ? "h-[70%]" : "h-full"
                    } ${
                      // Apara a tampa lascada e a borda serrilhada do recorte.
                      slug === "biohack"
                        ? "[clip-path:inset(6%_8%_3.8%_8.4%_round_3%_3%_6%_6%/1%_1%_2%_2%)]"
                        : ""
                    }`}
                  />
                </span>
                <span
                  className={`${itemTitle} mt-4 block group-hover:text-accent-text`}
                >
                  {name}
                </span>
                <span className={`${sectionText} block text-fg-muted`}>
                  {sub}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
