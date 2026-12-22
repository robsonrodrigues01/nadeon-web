"use client";

import React from "react";
import Image from "next/image";
import { MobileSource } from "./mobile-source";
import Link from "next/link";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import type { Market } from "@/lib/market";
import { DEFAULT_MARKET, useMarket } from "@/lib/market";
import { formatFreeShippingLabel } from "@/lib/market/shipping";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
  sectionTitle,
} from "./home-grid";
import styles from "./bottom-cta.module.css";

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

  return (
    <section
      aria-labelledby="bottom-cta-title"
      data-theme="dark"
      className="bg-bg text-fg"
    >
      <div className="relative isolate overflow-clip md:min-h-[max(40rem,51vw)]">
        <div
          className={`${homeGrid} flex flex-col items-center pt-12 text-center md:pt-[max(2.5rem,3.25vw)]`}
        >
          <h2 id="bottom-cta-title" className={sectionTitle}>
            Start your routine today.
          </h2>
          <p className={`${sectionText} mt-3 md:mt-[1vw]`}>
            {NEWSLETTER_ENABLED && (
              <strong className="block text-accent-text">
                10% off your first order
              </strong>
            )}
            <span>{subtext}</span>
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3 md:mt-[1.5vw]">
            <Link href="/human/shop" className={primaryButton}>
              Shop all formulas
            </Link>
            <Link href="/human/quiz" className={outlineButton}>
              Take the 60-second quiz
            </Link>
          </div>
        </div>
        <picture>
          <MobileSource
            media="(width < 48rem)"
            src="/heroes/routine-sunrise-m.webp"
          />
          <Image
            src="/heroes/routine-sunrise-d.webp"
            alt="BioHack, Full Charge, Renew and Glow on a stone ledge at sunrise"
            width={1820}
            height={1024}
            sizes="100vw"
            className="relative -z-10 -mt-[56vw] aspect-[1024/1400] w-full object-cover object-top mask-t-from-55% md:absolute md:inset-0 md:mt-0 md:aspect-auto md:h-full md:mask-none"
          />
        </picture>
        <div aria-hidden="true" className={styles.night} />
      </div>
    </section>
  );
}
