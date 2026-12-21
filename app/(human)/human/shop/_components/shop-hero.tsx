import Image from "next/image";
import React from "react";
import Link from "next/link";

import type { Product } from "@/lib/contracts/catalog";
import { ProductLineup, selectHumanPacks } from "./product-lineup";

export function ShopHero({ products }: { products: Product[] }) {
  const campaign = ["biohack", "glow", "powerhouse"].every((slug) =>
    products.some((product) => product.slug === slug)
  );
  return (
    <section
      aria-labelledby="shop-hero-heading"
      className="relative isolate overflow-hidden bg-bg text-fg border-b border-border/40"
    >
      {campaign && (
        <picture>
          <source
            media="(max-width: 1023px)"
            srcSet="/heroes/shop-gold-silk-mobile.webp"
          />
          <Image
            src="/heroes/shop-gold-silk.webp"
            alt="BioHack, Glow and Powerhouse on marble against golden silk"
            width={2172}
            height={724}
            loading="eager"
            sizes="100vw"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom lg:object-right"
          />
        </picture>
      )}
      <div
        className={
          campaign
            ? "pb-[68%] lg:pb-0 lg:flex lg:items-center lg:min-h-[33.333vw]"
            : "flex flex-col items-center lg:flex-row"
        }
      >
        <div
          className={
            campaign
              ? "px-[6%] pt-7 pb-5 lg:from-bg lg:to-transparent lg:bg-gradient-to-r lg:self-stretch lg:flex lg:flex-col lg:justify-center lg:via-bg/80 lg:w-[53%] lg:py-6 lg:pr-[7%]"
              : "p-8"
          }
        >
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
          <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-accent ">
            THE HUMAN LINE · 7 FORMULAS
          </p>

          {/* Main heading */}
          <h1
            id="shop-hero-heading"
            className="mt-3 font-[family-name:var(--font-archivo)] text-4xl lg:text-[4.6vw] leading-none font-extrabold tracking-tight uppercase "
          >
            Shop all formulas
          </h1>

          {/* Subtitle */}
          <p className="body mt-4 text-base sm:text-lg lg:text-[1.3vw] text-fg max-w-xl leading-relaxed">
            NMN and NAD<sup>+</sup> in capsules, powders and tinctures. Tested
            lot by lot in our Clifton, NJ lab.
          </p>
        </div>

        {!campaign && <ProductLineup products={selectHumanPacks(products)} />}
      </div>
    </section>
  );
}
