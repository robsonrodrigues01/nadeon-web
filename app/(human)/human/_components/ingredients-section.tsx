"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { homeGrid } from "./home-grid";

// Photo width and height in px, then height on the shelf in %.
const jars: Record<string, [number, number, number]> = {
  biohack: [700, 1359, 56],
  "full-charge": [623, 1252, 56],
  glow: [700, 738, 34],
  renew: [623, 1252, 56],
  prime: [700, 701, 34],
  powerhouse: [700, 1816, 58],
  daylight: [700, 1670, 56],
};

export function IngredientsSection() {
  const [active, setActive] = useState("NMN");
  const ingredients = [
    {
      name: "NMN",
      description: "The direct building block of NAD⁺.",
      dosing: [
        { name: "BioHack", amount: "500 mg", slug: "biohack" },
        { name: "Full Charge", amount: "500 mg", slug: "full-charge" },
        { name: "Glow", amount: "250 mg", slug: "glow" },
      ],
    },
    {
      name: "NAD⁺",
      description: "The coenzyme your cells use to make energy.",
      dosing: [
        { name: "Renew", amount: "500 mg", slug: "renew" },
        { name: "Prime", amount: "250 mg", slug: "prime" },
      ],
    },
    {
      name: "Trans-resveratrol",
      description: "A plant polyphenol often paired with NMN and NAD⁺.",
      dosing: [
        { name: "Full Charge", amount: "100 mg", slug: "full-charge" },
        { name: "Renew", amount: "250 mg", slug: "renew" },
      ],
    },
    {
      name: "Ubiquinol",
      description: "The active form of CoQ10, in MCT oil.",
      dosing: [{ name: "Powerhouse", amount: "100 mg", slug: "powerhouse" }],
    },
    {
      name: "Collagen peptides",
      description: "Protein for skin, hair and nails.",
      dosing: [{ name: "Glow", amount: "5 g", slug: "glow" }],
    },
    {
      name: "Vitamin D3 + K2",
      description: "Two fat-soluble vitamins that work together.",
      dosing: [
        { name: "Daylight", amount: "2,000 IU + 100 mcg", slug: "daylight" },
      ],
    },
  ];

  return (
    <section
      id="ingredients"
      aria-labelledby="ingredients-title"
      className="scroll-mt-20 border-b border-border bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_8%)] text-fg"
    >
      <div className={`${homeGrid} py-10 lg:py-14`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="ingredients-title"
            className="font-archivo text-3xl font-black uppercase leading-none tracking-tight sm:text-4xl lg:text-[2.6rem]"
          >
            What goes in, and how much
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 text-sm font-bold lg:gap-x-6">
            <Link
              href="/human/shop"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-xs uppercase tracking-wider text-accent-fg hover:brightness-105 sm:px-6"
            >
              Shop by ingredient
            </Link>
            <Link
              href="/science"
              className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-accent-text"
            >
              Read the science <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:mt-9 lg:grid-cols-[35%_1fr] lg:gap-10">
          <div className="relative aspect-[2.6] lg:aspect-auto">
            <Image
              src="/heroes/ingredient-macro.webp"
              alt=""
              width={562}
              height={662}
              sizes="(min-width: 64rem) 31.5vw, 90vw"
              className="absolute inset-0 h-full w-full object-cover md:mask-b-from-45% md:mask-b-to-90%"
            />
            {/* The formulas with the active ingredient, named in the table. */}
            {ingredients.map((item) => (
              <div
                key={item.name}
                aria-hidden="true"
                className="absolute inset-0 hidden items-end justify-center gap-[3%] px-[4%] pb-[3%] md:flex"
              >
                {item.dosing.map((dose, i) => (
                  <Image
                    key={dose.slug}
                    src={`/products/${dose.slug}.webp`}
                    alt=""
                    width={jars[dose.slug][0]}
                    height={jars[dose.slug][1]}
                    sizes="(min-width: 64rem) 11vw, 15vw"
                    style={{
                      height: `${jars[dose.slug][2]}%`,
                      transitionDelay:
                        item.name === active ? `${120 + i * 80}ms` : "0ms",
                    }}
                    className={`w-auto min-w-0 object-contain object-bottom drop-shadow-xl transition-[translate,opacity] motion-reduce:transition-none ${item.name === active ? "duration-600 ease-out" : "translate-y-[12%] opacity-0 duration-200"}`}
                  />
                ))}
              </div>
            ))}
          </div>
          <table
            aria-labelledby="ingredients-title"
            className="hidden w-full text-left md:table"
          >
            <thead className="font-archivo text-sm uppercase tracking-wide">
              <tr>
                <th scope="col" className="pb-3 pl-3">
                  Ingredient
                </th>
                <th scope="col" className="pb-3">
                  Formula
                </th>
                <th scope="col" className="pb-3 pr-3 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            {ingredients.map((item) => (
              <tbody
                key={item.name}
                onPointerEnter={() => setActive(item.name)}
                onFocus={() => setActive(item.name)}
                className={`border-t border-fg/30 transition-colors duration-300 motion-reduce:transition-none ${item.name === active ? "bg-accent/25" : ""}`}
              >
                {item.dosing.map((dose, index) => (
                  <tr key={dose.slug}>
                    {index === 0 && (
                      <th
                        scope="rowgroup"
                        rowSpan={item.dosing.length}
                        className="w-1/2 py-3 pl-3 pr-4 align-top"
                      >
                        <span className="font-archivo text-xl font-black xl:text-2xl">
                          {item.name}
                        </span>
                        <span className="mt-1 block text-sm font-normal text-fg-muted">
                          {item.description}
                        </span>
                      </th>
                    )}
                    <td>
                      <Link
                        className="inline-flex min-h-11 min-w-11 items-center hover:underline underline-offset-4"
                        href={`/human/products/${dose.slug}`}
                      >
                        {dose.name}
                      </Link>
                    </td>
                    <td className="pr-3 text-right font-bold tabular-nums">
                      {dose.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
          <div className="md:hidden">
            {ingredients.map((item, index) => (
              <details
                key={item.name}
                open={index === 0}
                className="group border-t border-fg/30 last:border-b"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-archivo text-lg font-black [&::-webkit-details-marker]:hidden">
                  {item.name}
                  <span
                    aria-hidden="true"
                    className="text-xl group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mb-2 text-sm text-fg-muted">{item.description}</p>
                {item.dosing.map((dose) => (
                  <Link
                    key={dose.slug}
                    href={`/human/products/${dose.slug}`}
                    className="flex min-h-11 items-center justify-between gap-2 py-1 text-sm"
                  >
                    <span className="flex items-center gap-3 underline underline-offset-4">
                      <Image
                        src={`/products/${dose.slug}.webp`}
                        alt=""
                        width={jars[dose.slug][0]}
                        height={jars[dose.slug][1]}
                        sizes="48px"
                        className="h-16 w-10 object-contain transition-[translate,opacity] duration-500 ease-out motion-reduce:transition-none starting:translate-y-4 starting:opacity-0"
                      />
                      {dose.name}
                    </span>
                    <strong className="text-right tabular-nums">
                      {dose.amount}
                    </strong>
                  </Link>
                ))}
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
