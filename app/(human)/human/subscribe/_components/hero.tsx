import { Campaign } from "@/components/commerce/campaign";
import React from "react";
import Link from "next/link";

import type { Product } from "@/lib/contracts/catalog";
import {
  ProductLineup,
  selectHumanPacks,
} from "../../shop/_components/product-lineup";

export interface HeroProps {
  products?: Product[];
  discountPercentage?: number | null;
}

export function Hero({
  products = [],
  discountPercentage = null,
}: HeroProps = {}) {
  const lineup = selectHumanPacks(
    products.filter((p) => p.sellingPlans.length)
  );
  const badgeText = discountPercentage
    ? `SUBSCRIBE & SAVE ${discountPercentage}%`
    : "SUBSCRIBE & SAVE";

  const saveText = discountPercentage
    ? `Save ${discountPercentage}% on every box`
    : "Save on every box";

  const artwork = ["biohack", "glow", "powerhouse"].every((slug) =>
    lineup.some(
      (p) =>
        p.slug === slug &&
        p.images[0] &&
        p.images[0] !== "/renders/placeholder.svg"
    )
  );
  const copy = (
    <div className="max-w-2xl">
      <span className="inline-block rounded-none bg-accent px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-fg">
        {badgeText}
      </span>

      <h1 className="mt-4 font-archivo text-4xl sm:text-6xl lg:text-[4.5vw] lg:text-balance font-black uppercase tracking-tight text-fg leading-none">
        Your routine,
        <br />
        <span className="text-accent">on autopilot</span>
      </h1>

      <p className="mt-4 text-base sm:text-xl text-fg-muted leading-relaxed max-w-xl">
        Your daily NMN and NAD<sup>+</sup>, delivered on your schedule.{" "}
        {saveText}, ship free every time, and skip, pause or cancel whenever you
        like.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Link
          href="/human/build-your-box"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none bg-accent px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Build your box
        </Link>
        <Link
          href="#how-it-works"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none border-2 border-border px-7 py-3 text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
        >
          How it works
        </Link>
      </div>
    </div>
  );
  return (
    <section
      aria-label="Subscribe & Save"
      className="border-b border-border text-fg"
    >
      {artwork ? (
        <Campaign name="human-subscribe">{copy}</Campaign>
      ) : (
        <div className="flex flex-col items-center gap-8 p-8 lg:flex-row">
          {copy}
          <ProductLineup products={lineup} />
        </div>
      )}
    </section>
  );
}
