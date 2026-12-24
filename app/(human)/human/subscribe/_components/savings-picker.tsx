"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PackImage } from "@/components/commerce/product-thumbnail";
import type { Market } from "@/lib/market/types";
import {
  homeGrid,
  itemTitle,
  primaryButton,
  sectionText,
  sectionTitle,
} from "../../_components/home-grid";
import {
  boxTotals,
  defaultQuantity,
  formatCents,
  frequencyOptions,
} from "../../build-your-box/_components/box-math";
import type { BoxProduct } from "../../build-your-box/_components/types";
import styles from "./savings-picker.module.css";

const JARS_PER_YEAR = 12;

// Keeps bottles, tubs and droppers at their real relative heights.
const PACK_HEIGHT: Record<string, string> = {
  Powders: "h-[68%]",
  Tinctures: "h-[90%]",
};

export interface SavingsPickerProps {
  products: BoxProduct[];
  intervals: number[];
  market: Market;
}

export function SavingsPicker({
  products,
  intervals,
  market,
}: SavingsPickerProps) {
  const frequencies = frequencyOptions(products, intervals);
  const [slug, setSlug] = useState(products[0]?.slug);
  // Same starting rhythm as Build your box.
  const [days, setDays] = useState(
    frequencies.includes(60) ? 60 : frequencies[0]
  );
  const product = products.find((p) => p.slug === slug);
  if (!product || !days) return null;

  const jars = defaultQuantity(days);
  const box = boxTotals([{ product, quantity: jars }], days);
  const yearOf = (p: BoxProduct) =>
    boxTotals([{ product: p, quantity: JARS_PER_YEAR }], days);
  const year = yearOf(product);
  const money = (cents: number) =>
    formatCents(cents, market).replace(/\.00$/, "");

  return (
    <section
      id="how-it-works"
      aria-labelledby="savings-title"
      className="scroll-mt-20 bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_12%)] text-fg"
    >
      <div className={`${homeGrid} py-12 md:py-[5vw]`}>
        <h2 id="savings-title" className={sectionTitle}>
          What you save
        </h2>
        <p className={`${sectionText} mt-3 max-w-[60ch] text-fg-muted`}>
          Choose a formula and how often it ships. You pay when each box ships.
        </p>

        <fieldset className="mt-8 min-w-0 md:mt-[2.5vw]">
          <legend className="sr-only">Formula</legend>
          <div className="-mx-[5.5%] flex snap-x scroll-px-[5.5%] overflow-x-auto px-[5.5%] md:mx-0 md:overflow-visible md:px-0">
            {products.map((p) => (
              <label key={p.slug} className={styles.pack}>
                <input
                  type="radio"
                  name="formula"
                  value={p.slug}
                  checked={p.slug === slug}
                  onChange={() => setSlug(p.slug)}
                  className="sr-only"
                />
                <span className="flex h-[clamp(10rem,17vw,24rem)] items-end justify-center">
                  {p.cover && p.cover !== "/renders/placeholder.svg" && (
                    <PackImage
                      src={p.cover}
                      alt=""
                      width={350}
                      height={680}
                      sizes="(min-width: 48rem) 14vw, 160px"
                      className={`${styles.photo} ${PACK_HEIGHT[p.format] ?? "h-full"} w-auto max-w-none object-contain`}
                    />
                  )}
                </span>
                <span className={`${itemTitle} mt-4 block`}>{p.name}</span>
                <span className="block text-sm text-fg-muted lg:text-[clamp(.875rem,.5rem+.5vw,1.5rem)]">
                  {formatCents(Math.round(p.listPrice * 100), market)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8 grid gap-10 md:mt-[4vw] md:grid-cols-2 md:gap-[5vw]">
          <div>
            <fieldset>
              <legend className={itemTitle}>Ship it every</legend>
              <div className="mt-4 flex gap-2 lg:gap-[.8vw]">
                {frequencies.map((interval) => (
                  <label key={interval} className={styles.rhythm}>
                    <input
                      type="radio"
                      name="rhythm"
                      value={interval}
                      checked={interval === days}
                      onChange={() => setDays(interval)}
                      className="sr-only"
                    />
                    <span className="block font-archivo text-[clamp(1.75rem,.75rem+2.25vw,4rem)] font-black leading-none">
                      {interval}
                    </span>
                    <span className="mt-1 block text-sm lg:text-[clamp(.875rem,.5rem+.5vw,1.5rem)]">
                      days
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className={`${sectionText} mt-5`}>
              <strong>
                {jars} {jars === 1 ? "jar" : "jars"} every {days} days
              </strong>
              <br />
              {formatCents(box.subscriptionCents, market)} per box, free
              shipping
            </p>
          </div>

          <div>
            <p aria-live="polite" aria-atomic="true">
              <span className={`${itemTitle} block`}>
                With {product.name}, you save
              </span>
              <span
                key={year.savingsCents}
                className={`${styles.amount} block font-archivo text-[clamp(4rem,1rem+8.5vw,14rem)] font-black leading-none tracking-tight tabular-nums`}
              >
                {money(year.savingsCents)}
              </span>
              <span className={`${sectionText} mt-2 block`}>
                a year. {money(year.subscriptionCents)} subscribed,{" "}
                {money(year.listCents)} one-time.
              </span>
            </p>
            <p className="mt-1 text-sm text-fg-muted">
              Based on one jar a month (30 servings).
            </p>
            <Link
              href="/human/build-your-box"
              className={`${primaryButton} mt-6 md:mt-[1.8vw]`}
            >
              Build your box
            </Link>
          </div>
        </div>

        <details className="group mt-10 border-t border-fg/25 md:mt-[4vw]">
          <summary
            className={`${itemTitle} flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-accent-ui [&::-webkit-details-marker]:hidden`}
          >
            See all formulas
            <span
              aria-hidden="true"
              className="relative size-5 shrink-0 text-accent-text before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-current group-open:after:hidden"
            />
          </summary>
          <table className="w-full text-left text-sm tabular-nums lg:text-[clamp(1rem,.5rem+.6vw,1.75rem)]">
            <caption className="sr-only">
              Cost of each formula for a year
            </caption>
            <thead>
              <tr className="border-b border-fg/25 align-bottom">
                <th scope="col" className="py-3 pr-2 font-bold">
                  Per year
                </th>
                <th scope="col" className="px-2 py-3 text-right font-bold">
                  One-time
                </th>
                <th scope="col" className="px-2 py-3 text-right font-bold">
                  Subscribe
                </th>
                <th scope="col" className="py-3 pl-2 text-right font-bold">
                  You save
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg/15">
              {products.map((p) => {
                const row = yearOf(p);
                return (
                  <tr key={p.slug}>
                    <th scope="row" className="py-3 pr-2 font-bold">
                      {p.name}
                    </th>
                    <td className="px-2 py-3 text-right text-fg-muted">
                      {formatCents(row.listCents, market)}
                    </td>
                    <td className="px-2 py-3 text-right">
                      {formatCents(row.subscriptionCents, market)}
                    </td>
                    <td className="py-3 pl-2 text-right font-bold text-accent-text">
                      {formatCents(row.savingsCents, market)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}
