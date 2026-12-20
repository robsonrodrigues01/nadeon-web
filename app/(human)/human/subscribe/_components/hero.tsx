import React from "react";
import Link from "next/link";

import type { Product } from "@/lib/contracts/catalog";
import {
  ProductLineup,
  hasPackPhoto,
} from "../../shop/_components/product-lineup";

export interface HeroProps {
  products?: Product[];
  discountPercentage?: number | null;
}

export function Hero({
  products = [],
  discountPercentage = null,
}: HeroProps = {}) {
  const eligible = products.filter(
    (p) => p.sellingPlans.length && hasPackPhoto(p)
  );
  const lineup = ["Capsules", "Powders", "Tinctures"].flatMap((format) => {
    const options = eligible.filter((p) => p.format === format);
    const pack = options.find((p) => p.slug === "biohack-powder") ?? options[0];
    return pack ? [pack] : [];
  });
  const badgeText = discountPercentage
    ? `SUBSCRIBE & SAVE ${discountPercentage}%`
    : "SUBSCRIBE & SAVE";

  const saveText = discountPercentage
    ? `Save ${discountPercentage}% on every box`
    : "Save on every box";

  return (
    <section
      aria-label="Subscribe & Save"
      className="relative overflow-hidden bg-bg-elevated text-fg border-b border-border py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 lg:gap-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-fg">
              {badgeText}
            </span>

            <h1 className="mt-6 font-archivo text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-fg leading-none">
              Your routine,
              <br />
              <span className="text-accent">on autopilot</span>
            </h1>

            <p className="mt-6 text-base sm:text-xl text-fg-muted leading-relaxed max-w-xl">
              Your daily NMN and NAD<sup>+</sup>, delivered on your schedule.{" "}
              {saveText}, ship free every time, and skip, pause or cancel
              whenever you like.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/human/build-your-box"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-accent px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
              >
                Build your box
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-border px-7 py-3 text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
              >
                How it works
              </Link>
            </div>
          </div>

          <ProductLineup products={lineup} />
        </div>
      </div>
    </section>
  );
}
