import React from "react";
import Link from "next/link";

import type { Product } from "@/lib/contracts/catalog";
import { ProductLineup, hasPackPhoto } from "./product-lineup";

export function ShopHero({ products }: { products: Product[] }) {
  const lineup = ["Capsules", "Powders", "Tinctures"].flatMap((format) => {
    const options = products.filter(
      (p) => p.format === format && hasPackPhoto(p)
    );
    const pack = options.find((p) => p.slug === "biohack-powder") ?? options[0];
    return pack ? [pack] : [];
  });
  return (
    <section
      aria-labelledby="shop-hero-heading"
      className="relative overflow-hidden bg-bg text-fg py-12 px-5 sm:px-8 lg:px-18 border-b border-border/40"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 lg:gap-12">
        <div className="max-w-2xl">
          {/* Semantic Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex items-center gap-2 text-xs text-fg-muted font-medium">
              <li>
                <Link
                  href="/"
                  className="hover:text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="opacity-40">
                /
              </li>
              <li>
                <Link
                  href="/human"
                  className="hover:text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                >
                  Human
                </Link>
              </li>
              <li aria-hidden="true" className="opacity-40">
                /
              </li>
              <li aria-current="page" className="text-fg font-semibold">
                Shop
              </li>
            </ol>
          </nav>

          {/* Eyebrow */}
          <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-accent bg-gradient-gold bg-clip-text text-transparent">
            THE HUMAN LINE · 7 FORMULAS
          </p>

          {/* Main heading */}
          <h1
            id="shop-hero-heading"
            className="hero mt-3 text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase bg-gradient-gold bg-clip-text text-transparent"
          >
            Shop all formulas
          </h1>

          {/* Subtitle */}
          <p className="body mt-4 text-base sm:text-lg lg:text-xl text-fg-muted max-w-xl leading-relaxed">
            NMN and NAD<sup>+</sup> in capsules, powders and tinctures. Tested
            lot by lot in our Clifton, NJ lab.
          </p>
        </div>

        <ProductLineup products={lineup} />
      </div>
    </section>
  );
}
