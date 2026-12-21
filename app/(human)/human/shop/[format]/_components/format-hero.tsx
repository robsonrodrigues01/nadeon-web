import { Campaign } from "@/components/commerce/campaign";
import type { Product } from "@/lib/contracts/catalog";
import { ProductLineup, hasPackPhoto } from "../../_components/product-lineup";
import Link from "next/link";
import type { ShopFormat } from "./format-config";

export interface FormatTab {
  format: ShopFormat;
  count: number;
}

export interface FormatHeroProps {
  current: ShopFormat;
  tabs: FormatTab[];
  products: Product[];
}

export function FormatHero({ current, tabs, products }: FormatHeroProps) {
  const packs = products.filter(hasPackPhoto);
  if (current.slug === "powders") {
    const index = packs.findIndex(
      (product) => product.slug === "biohack-powder"
    );
    if (index > 0) packs.unshift(...packs.splice(index, 1));
  }

  const name = current.slug;
  const artwork =
    (name === "capsules" &&
      ["biohack", "full-charge", "renew"].every((slug) =>
        packs.some((p) => p.slug === slug)
      )) ||
    (name === "powders" &&
      packs.length === 2 &&
      ["glow", "prime"].every((slug) => packs.some((p) => p.slug === slug))) ||
    (name === "tinctures" &&
      ["powerhouse", "daylight"].every((slug) =>
        packs.some((p) => p.slug === slug)
      ));
  const heading = (
    <>
      {" "}
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="underline-offset-4 hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/human" className="underline-offset-4 hover:underline">
              Human
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href="/human/shop"
              className="underline-offset-4 hover:underline"
            >
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-bold text-fg">
            {current.label}
          </li>
        </ol>
      </nav>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-accent">
        Shop by format
      </p>
      <h1 className="title mt-3 text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-7xl">
        {current.label}
      </h1>
    </>
  );
  return (
    <section className="bg-bg text-fg">
      {artwork ? (
        <Campaign name={name}>{heading}</Campaign>
      ) : (
        <div className="px-[6%] pt-8">{heading}</div>
      )}
      <div className="px-[6%] pb-8">
        <nav aria-label="Formats" className="mt-8">
          <ul className="flex flex-col gap-3 sm:flex-row">
            {tabs.map(({ format, count }) => {
              const isCurrent = format.slug === current.slug;
              return (
                <li key={format.slug} className="sm:flex-1">
                  <Link
                    href={`/human/shop/${format.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex min-h-11 flex-col items-center justify-center rounded-card border px-4 py-3 text-center font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isCurrent
                        ? "border-accent bg-accent text-accent-fg"
                        : "border-border text-fg hover:border-accent"
                    }`}
                  >
                    <span className="text-base">{format.label}</span>
                    <span className="mt-0.5 text-xs font-semibold opacity-80">
                      {count} formulas
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex justify-center empty:hidden mt-8">
          {!artwork && <ProductLineup products={packs.slice(0, 3)} />}
        </div>
      </div>
    </section>
  );
}
