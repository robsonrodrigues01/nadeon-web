import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { homeGrid } from "./home-grid";

const bands = [
  {
    range: "25–34",
    portrait: "25-34",
    product: "BioHack",
    formula: "NMN 500 mg",
    slug: "biohack",
  },
  {
    range: "35–49",
    portrait: "35-49",
    product: "Full Charge",
    formula: "NMN 4-in-1",
    slug: "full-charge",
  },
  {
    range: "50+",
    portrait: "50-plus",
    product: "Renew",
    formula: "NAD+ + Resveratrol",
    slug: "renew",
  },
];

export function AgeBands() {
  return (
    <section
      id="shop-by-age"
      aria-labelledby="age-bands-title"
      className="scroll-mt-24 border-b border-border bg-bg text-fg"
    >
      <div className={`${homeGrid} py-12 lg:py-16`}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2
            id="age-bands-title"
            className="font-archivo text-4xl font-black uppercase leading-none tracking-tight lg:text-6xl"
          >
            Shop by age
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-6">
            <Link
              href="/human/quiz"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-3 text-xs font-bold uppercase tracking-wide text-accent-fg sm:px-6 sm:text-sm"
            >
              Find my formula
            </Link>
            <Link
              href="/human/compare"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-bold underline underline-offset-4 sm:text-base"
            >
              Compare all formulas <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="grid snap-x snap-mandatory grid-flow-col auto-cols-[87%] gap-3 overflow-x-auto md:grid-flow-row md:grid-cols-3">
          {bands.map(({ range, portrait, product, formula, slug }) => (
            <Link
              key={slug}
              href={`/human/products/${slug}`}
              aria-label={`${range}, ${product}, ${formula}`}
              className="group min-w-0 snap-start focus-visible:-outline-offset-2"
            >
              <div className="relative overflow-hidden">
                <Image
                  src={`/age/${portrait}.webp`}
                  alt=""
                  width={1254}
                  height={1254}
                  sizes="(min-width: 48rem) 30vw, 79vw"
                  className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-fg/85 to-transparent px-5 pb-4 pt-16 font-archivo text-4xl font-black leading-none text-bg-elevated lg:text-5xl [&>span]:inline-block [&>span]:transition-transform [&>span]:duration-500 group-hover:[&>span]:translate-x-14 group-focus-visible:[&>span]:translate-x-14 motion-reduce:[&>span]:transition-none">
                  <span>{range}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 py-3 lg:gap-4">
                <span className="relative h-20 w-10 shrink-0 z-10 origin-bottom-left transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-150 group-focus-visible:-translate-y-1 group-focus-visible:scale-150 motion-reduce:transition-none lg:h-24 lg:w-12">
                  <Image
                    src={`/products/${slug}.webp`}
                    alt={`${product} - ${formula}`}
                    fill
                    sizes="82px"
                    className="object-contain"
                  />
                </span>
                <div className="min-w-0 wrap-anywhere transition-transform duration-500 ease-out group-hover:translate-x-7 group-focus-visible:translate-x-7 motion-reduce:transition-none">
                  <h3 className="font-archivo text-lg font-extrabold tracking-tight lg:text-2xl">
                    {product}
                  </h3>
                  <p className="text-sm lg:text-lg">{formula}</p>
                </div>
                <span className="ml-auto grid size-11 shrink-0 place-items-center rounded-full border border-fg transition-colors group-hover:bg-accent">
                  <ArrowRight aria-hidden="true" size={22} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
