import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
  sectionTitle,
} from "../../_components/home-grid";
import { MobileSource } from "../../_components/mobile-source";

export interface BottomCtaProps {
  discountPercentage?: number | null;
}

export function BottomCta({ discountPercentage = null }: BottomCtaProps = {}) {
  return (
    <section
      aria-labelledby="bottom-cta-title"
      className="relative isolate overflow-clip bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_25%)] text-fg"
    >
      <div
        className={`${homeGrid} pt-12 lg:flex lg:min-h-[max(28rem,33.333vw)] lg:flex-col lg:items-start lg:justify-center lg:py-[3vw]`}
      >
        <h2 id="bottom-cta-title" className={sectionTitle}>
          Set it once. <br />
          Save every time.
        </h2>
        <p className={`${sectionText} mt-4 max-w-[34ch]`}>
          {discountPercentage
            ? `Save ${discountPercentage}% on every box`
            : "Save on every box"}
          , with free shipping. Skip, pause or cancel anytime.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 lg:mt-[1.8vw]">
          <Link href="/human/build-your-box" className={primaryButton}>
            Build your box
          </Link>
          <Link href="/human/quiz" className={outlineButton}>
            Take the quiz
          </Link>
        </div>
      </div>
      <picture>
        <MobileSource src="/heroes/age-m.webp" />
        <Image
          src="/heroes/age-d.webp"
          alt=""
          width={2172}
          height={724}
          sizes="100vw"
          className="relative -z-10 -mt-[38vw] aspect-[1024/1536] w-full object-cover object-bottom mask-t-from-60% md:mt-6 md:mask-t-from-95% md:aspect-[2/1] md:object-right lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto lg:h-full lg:mask-none"
        />
      </picture>
    </section>
  );
}
