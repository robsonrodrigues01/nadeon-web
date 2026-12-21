import { Campaign } from "@/components/commerce/campaign";
import React from "react";
import Link from "next/link";
import { ProductPhoto } from "@/components/commerce/product-photo";

export function AgeBands({
  photos = {},
}: { photos?: Record<string, string[]> } = {}) {
  const bands = [
    {
      range: "25 to 34",
      tagline: "Build the habit early",
      product: "BioHack",
      formula: "NMN 500 mg",
      image: "/products/biohack.webp",
      href: "/human/products/biohack",
    },
    {
      range: "35 to 49",
      tagline: "Go beyond NMN alone",
      product: "Full Charge",
      formula: "NMN 4-in-1",
      image: "/products/full-charge.webp",
      href: "/human/products/full-charge",
    },
    {
      range: "50+",
      tagline: "Add direct NAD⁺",
      product: "Renew",
      formula: "NAD+ + Resveratrol",
      image: "/products/renew.webp",
      href: "/human/products/renew",
    },
  ];

  return (
    <section
      aria-labelledby="age-bands-title"
      className="w-full border-b border-border bg-bg text-fg pb-16 sm:pb-20 lg:pb-24"
    >
      <Campaign name="age">
        {" "}
        <div className="max-w-2xl">
          <span className="inline-block rounded-none bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent border border-border">
            FOR EVERY STAGE
          </span>
          <h2
            id="age-bands-title"
            className="mt-4 font-archivo text-3xl sm:text-4xl lg:text-[4.8vw] lg:leading-none font-black uppercase tracking-tight text-fg"
          >
            Your age, your formula
          </h2>
        </div>
      </Campaign>{" "}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bands.map((band) => (
            <div
              key={band.range}
              className="flex flex-col justify-between rounded-card border border-border bg-bg-elevated p-8 shadow-card"
            >
              <div>
                <span className="font-archivo text-3xl sm:text-4xl font-black text-accent">
                  {band.range}
                </span>
                <p className="mt-2 text-base font-semibold text-fg">
                  {band.tagline}
                </p>
                <div className="mt-6 flex items-center justify-center py-4">
                  <div className="relative h-32 w-32">
                    <ProductPhoto
                      images={photos[band.href.split("/").pop()!]}
                      src={band.image}
                      alt={`${band.product} - ${band.formula}`}
                      fill
                      sizes="128px"
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4 text-center">
                <span className="text-xs uppercase font-medium text-fg-muted block">
                  Our pick:
                </span>
                <Link
                  href={band.href}
                  className="mt-1 inline-block font-archivo text-lg font-bold text-fg hover:text-accent transition-colors"
                >
                  {band.product} · {band.formula}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/human/quiz"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none bg-accent px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
          >
            Find my formula
          </Link>
          <Link
            href="/human/shop"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-none border-2 border-border px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
          >
            Compare all formulas
          </Link>
        </div>
      </div>
    </section>
  );
}
