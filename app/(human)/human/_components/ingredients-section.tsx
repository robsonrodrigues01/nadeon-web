import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function IngredientsSection() {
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
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="ingredients-title"
            className="font-archivo text-3xl font-black uppercase leading-none tracking-tight sm:text-4xl lg:text-[min(3.15vw,2.6rem)]"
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
              sizes="(min-width: 1280px) 415px, (min-width: 1024px) 35vw, 100vw"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <table
            aria-labelledby="ingredients-title"
            className="hidden w-full text-left md:table"
          >
            <thead className="font-archivo text-sm uppercase tracking-wide">
              <tr>
                <th scope="col" className="pb-3">
                  Ingredient
                </th>
                <th scope="col" className="pb-3">
                  Formula
                </th>
                <th scope="col" className="pb-3 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            {ingredients.map((item) => (
              <tbody key={item.name} className="border-t border-fg/30">
                {item.dosing.map((dose, index) => (
                  <tr key={dose.slug}>
                    {index === 0 && (
                      <th
                        scope="rowgroup"
                        rowSpan={item.dosing.length}
                        className="w-1/2 py-3 pr-4 align-top"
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
                        className="inline-flex min-h-11 items-center hover:underline underline-offset-4"
                        href={`/human/products/${dose.slug}`}
                      >
                        {dose.name}
                      </Link>
                    </td>
                    <td className="text-right font-bold tabular-nums">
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
                    className="flex min-h-11 items-center justify-between gap-2 text-sm"
                  >
                    <span className="underline underline-offset-4">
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
