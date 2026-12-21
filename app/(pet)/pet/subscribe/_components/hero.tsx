import { Campaign } from "@/components/commerce/campaign";
import React from "react";
import Link from "next/link";

import { ProductLineup } from "@/app/(human)/human/shop/_components/product-lineup";
import type { Product } from "@/lib/contracts/catalog";

interface HeroProps {
  products: Product[];
  discountPercentage?: number | null;
}

export function Hero({ products, discountPercentage = null }: HeroProps) {
  const eligible = products.filter((p) => p.sellingPlans.length);
  const chews = ["more-good-years", "golden-years", "still-sharp"].flatMap(
    (slug) => eligible.filter((product) => product.slug === slug)
  );
  const badgeText = discountPercentage
    ? `SUBSCRIBE & SAVE ${discountPercentage}%`
    : "SUBSCRIBE & SAVE";
  const descText = discountPercentage
    ? `Their daily chew, delivered on your schedule. Save ${discountPercentage}% on every order. Skip, pause or cancel anytime, no calls needed.`
    : "Their daily chew, delivered on your schedule. Save on every order. Skip, pause or cancel anytime, no calls needed.";

  const artwork = ["more-good-years", "golden-years", "still-sharp"].every(
    (slug) =>
      chews.some(
        (p) =>
          p.slug === slug &&
          p.images[0] &&
          p.images[0] !== "/renders/placeholder.svg"
      )
  );
  const copy = (
    <div className="relative z-10 max-w-2xl text-left">
      <span className="inline-block rounded-full bg-fg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-bg">
        {badgeText}
      </span>
      <h1
        id="hero-heading"
        className="mt-4 font-sans text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-fg sm:text-5xl lg:text-[4.5vw] lg:text-balance"
      >
        Never run out of good days.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-fg sm:text-lg">
        {descText}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
        <Link
          href="/pet/build-your-box"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-fg px-7 py-3 text-sm font-bold text-bg transition hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg sm:text-base"
        >
          Build a subscription
        </Link>
        <Link
          href="#how-it-works"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-fg px-5 py-2.5 text-sm font-bold text-fg transition hover:bg-fg/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg sm:text-base"
        >
          How it works
        </Link>
      </div>
    </div>
  );
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border text-fg"
    >
      {artwork ? (
        <Campaign name="pet-subscribe">{copy}</Campaign>
      ) : (
        <div className="flex flex-col items-center gap-8 p-8 lg:flex-row">
          {copy}
          <ProductLineup products={chews} />
        </div>
      )}
    </section>
  );
}
