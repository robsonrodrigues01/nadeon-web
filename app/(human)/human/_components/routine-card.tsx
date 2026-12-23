"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Claim } from "@/components/commerce/product-card/claim";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";
import { useAddToCart } from "@/components/commerce/product-card/use-add-to-cart";
import { Button } from "@/components/ui/button";
import { useMarket } from "@/lib/market/context";
import { formatMoneyWithMarket } from "@/lib/market/formatter";

const PLACEHOLDER = "/renders/placeholder.svg";

// The catalog colors of these packs are near black and turn grey as a tint.
const TINTS: Record<string, string> = {
  biohack: "var(--product-lilac)",
  "full-charge": "var(--product-amber)",
  renew: "var(--product-rose)",
  glow: "color-mix(in srgb, var(--product-coral), var(--product-amber))",
  prime: "var(--product-mint)",
};

// Cut-out packs stand on one shelf line at a similar visual size.
const PACKS: Record<string, { height: string; shadow: string }> = {
  Capsules: { height: "h-[72%]", shadow: "w-[44%]" },
  Powders: { height: "h-[52%]", shadow: "w-[60%]" },
  Tinctures: { height: "h-[76%]", shadow: "w-[36%]" },
  "Soft chews": { height: "h-[68%]", shadow: "w-[54%]" },
  Treats: { height: "h-[68%]", shadow: "w-[54%]" },
  Powder: { height: "h-[52%]", shadow: "w-[56%]" },
  Oils: { height: "h-[76%]", shadow: "w-[36%]" },
  Drops: { height: "h-[76%]", shadow: "w-[36%]" },
  "Top-dress": { height: "h-[58%]", shadow: "w-[62%]" },
};

const SIZES =
  "(min-width: 1024px) clamp(236px, 19.6vw, 340px), (min-width: 640px) 38vw, 68vw";

export function RoutineCard({ product }: { product: ProductCardData }) {
  const { isAdding, feedback, addToCart } = useAddToCart(product);
  const { market } = useMarket();
  const { slug, name, images } = product;
  const price = formatMoneyWithMarket(
    product.variants[0]?.price ?? { amount: 0, currencyCode: "USD" },
    market
  );
  const discount = product.sellingPlans[0]?.discountPercentage;
  const benefit =
    product.claims.find(({ isClaim }) => isClaim)?.text ?? product.benefits[0];
  const isPet = product.line === "pet";
  const href = `/${isPet ? "pet" : "human"}/products/${slug}`;
  const pack = PACKS[product.format];
  // Every gallery keeps the photo of the product in use second to last.
  const inUse = images.length > 2 ? images.at(-2) : undefined;
  const tint = TINTS[slug] ?? product.color ?? "var(--product-amber)";

  return (
    <article
      aria-labelledby={`product-heading-${slug}`}
      className="group grid min-w-0 snap-start grid-rows-[auto_1fr_auto]"
    >
      <Link
        href={href}
        aria-label={`View details for ${name}`}
        style={{ "--tint": tint } as CSSProperties}
        className="relative block aspect-[1/1.08] overflow-hidden bg-[color-mix(in_srgb,var(--tint)_27%,var(--bg-elevated))] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-ui"
      >
        {pack && (
          <span
            aria-hidden="true"
            className={`absolute bottom-[10.5%] left-1/2 h-[6%] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--fg)_42%,transparent),transparent)] ${pack.shadow}`}
          />
        )}
        <span
          className={`absolute inset-x-0 ${pack ? `bottom-[13%] ${pack.height}` : "-bottom-[3%] h-full"}`}
        >
          <Image
            src={images[0] || PLACEHOLDER}
            alt={`${name} - ${product.technicalName}`}
            fill
            sizes={SIZES}
            className={`object-contain object-bottom ${pack ? "" : "mix-blend-multiply"}`}
          />
        </span>
        {inUse && (
          // display: none keeps touch devices from downloading it.
          <Image
            src={inUse}
            alt=""
            aria-hidden="true"
            fill
            sizes={SIZES}
            className="hidden object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:block"
          />
        )}
      </Link>

      <div className="min-h-36 pt-2 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 min-[280px]:flex-nowrap">
          <h3
            id={`product-heading-${slug}`}
            className={`font-archivo leading-tight font-black tracking-tight uppercase ${isPet ? "text-lg" : "text-xl"}`}
          >
            <Link
              href={href}
              className="inline-flex min-h-11 min-w-11 items-center py-1.5 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent-ui"
            >
              {name}
            </Link>
          </h3>
          <span className="text-[0.8125rem] whitespace-nowrap text-fg-muted">
            {product.format}
          </span>
        </div>
        <p className="-mt-1.5 text-[0.9375rem] leading-snug font-medium">
          {product.technicalName}
        </p>
        {benefit && (
          <p className="mt-1.5 text-sm leading-snug text-fg-muted">
            <Claim>{benefit}</Claim>
          </p>
        )}
        {isPet && (
          <p role="note" className="mt-1.5 text-xs text-accent-text">
            For animal use only.
            {product.species === "horse" &&
              " Equine products: not for horses intended for food."}
          </p>
        )}
      </div>

      <div className="flex min-h-[4.375rem] flex-wrap items-center justify-between gap-2 border-t border-border pt-3 min-[280px]:flex-nowrap">
        <div>
          <p className="text-lg leading-tight font-bold tabular-nums">
            {price}
          </p>
          {discount && !feedback && (
            <p className="text-xs text-fg-muted">
              or subscribe and save {discount}%
            </p>
          )}
          <p
            aria-live="polite"
            aria-atomic="true"
            className="text-xs font-medium text-accent-text"
          >
            {feedback}
          </p>
        </div>
        <Button
          variant="secondary"
          isLoading={isAdding}
          loadingText="Adding..."
          onClick={addToCart}
          aria-label={`Add to cart: ${name}, ${price}`}
          className="shrink-0 border-fg/45 px-4 text-[0.8125rem] tracking-normal normal-case hover:border-accent hover:bg-accent hover:text-accent-fg"
        >
          Add to cart
        </Button>
      </div>
    </article>
  );
}
