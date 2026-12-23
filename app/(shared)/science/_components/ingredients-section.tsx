import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { Claim } from "@/components/commerce/product-card/claim";
import type { Ingredient } from "./ingredient-data";

const cell = "py-[max(1rem,1.25vw)] pr-[2vw] align-top";
const row = "py-[max(.375rem,.5vw)] align-top";
const rowHeight = "min-h-[max(3.5rem,4.5vw)] items-center";

const jarSize = "h-[max(3.5rem,4.5vw)] w-[max(2.25rem,3vw)]";

function FormulaJar({ src, className }: { src?: string; className: string }) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={64}
      sizes="(min-width: 80rem) 6vw, 80px"
      className={`${className} shrink-0 object-contain`}
    />
  );
}

export function IngredientsSection({
  ingredients,
}: {
  ingredients: Ingredient[];
}) {
  return (
    <section
      id="ingredients"
      aria-labelledby="ingredients-title"
      className="scroll-mt-20 [&_:is(summary,a)]:focus-visible:outline-2 [&_:is(summary,a)]:focus-visible:outline-offset-2 [&_:is(summary,a)]:focus-visible:outline-accent-ui bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_8%)] text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <div className="lg:grid lg:grid-cols-[2fr_3fr] lg:items-end lg:gap-[4vw]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-text lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
              Ingredient deep dives
            </p>
            <h2 id="ingredients-title" className={`${sectionTitle} mt-3`}>
              Four ingredients, explained
            </h2>
          </div>
          <div className="mt-8 hidden grid-cols-2 gap-[max(1rem,1.5vw)] md:grid lg:mt-0">
            {ingredients.map(
              ({ id, photo }) =>
                photo && (
                  <figure key={id}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={1600}
                      height={1067}
                      sizes="(min-width: 64rem) 27vw, 45vw"
                      className="h-auto w-full"
                    />
                    <figcaption className="mt-2 text-sm text-fg-muted lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
                      {photo.caption}
                    </figcaption>
                  </figure>
                )
            )}
          </div>
        </div>

        <table
          aria-labelledby="ingredients-title"
          className="mt-[max(2rem,2.5vw)] hidden w-full table-fixed text-left text-sm leading-relaxed md:table lg:text-[clamp(.9375rem,.625rem+.5vw,1.75rem)]"
        >
          <thead className="font-archivo uppercase tracking-wide">
            <tr className="align-bottom [&_th]:pb-3 [&_th]:pr-[2vw]">
              <th scope="col" className="w-[22%]">
                Ingredient
              </th>
              <th scope="col">What it is</th>
              <th scope="col">Why we use it</th>
              <th scope="col" className="w-[20%]">
                Formula
              </th>
              <th scope="col" className="w-[11%] pr-0! text-right">
                Amount
              </th>
            </tr>
          </thead>
          {ingredients.map((item) => (
            <tbody key={item.id} className="border-t border-fg/30">
              {item.formulas.map((formula, index) => (
                <tr key={formula.slug}>
                  {index === 0 && (
                    <>
                      <th
                        scope="rowgroup"
                        rowSpan={item.formulas.length}
                        className={cell}
                      >
                        <h3 className="font-archivo text-xl font-black leading-tight lg:text-[clamp(1.375rem,.5rem+1.15vw,2.5rem)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 font-normal text-fg-muted">
                          {item.subtitle}
                        </p>
                      </th>
                      <td rowSpan={item.formulas.length} className={cell}>
                        {item.whatItIs}
                      </td>
                      <td rowSpan={item.formulas.length} className={cell}>
                        <Claim>{item.whyWeUse}</Claim>
                      </td>
                    </>
                  )}
                  <td className={row}>
                    <Link
                      href={`/human/products/${formula.slug}`}
                      className={`${rowHeight} group/link flex w-fit gap-[max(.625rem,1vw)] font-bold`}
                    >
                      <FormulaJar src={formula.image} className={jarSize} />
                      <span className="underline decoration-fg/30 underline-offset-4 group-hover/link:decoration-fg">
                        {formula.name}
                      </span>
                    </Link>
                  </td>
                  <td className={row}>
                    <span
                      className={`${rowHeight} flex justify-end whitespace-nowrap font-bold tabular-nums`}
                    >
                      {formula.amount}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>

        <div className="mt-8 md:hidden">
          {ingredients.map((item, index) => (
            <details
              key={item.id}
              open={index === 0}
              className="group border-t border-fg/30 last:border-b"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-archivo text-lg font-black [&::-webkit-details-marker]:hidden">
                {item.title}
                <Plus
                  aria-hidden="true"
                  size={20}
                  className="group-open:rotate-45"
                />
              </summary>
              <p className="text-sm text-fg-muted">{item.subtitle}</p>
              {item.photo && (
                <Image
                  src={item.photo.src}
                  alt={item.photo.alt}
                  width={1600}
                  height={1067}
                  sizes="90vw"
                  className="mt-3 h-auto w-full"
                />
              )}
              <dl className="mt-3 space-y-3 leading-relaxed">
                <div>
                  <dt className="text-sm font-bold">What it is</dt>
                  <dd>{item.whatItIs}</dd>
                </div>
                <div>
                  <dt className="text-sm font-bold">Why we use it</dt>
                  <dd>
                    <Claim>{item.whyWeUse}</Claim>
                  </dd>
                </div>
              </dl>
              <ul className="mb-5 mt-4 divide-y divide-fg/15 border-t border-fg/15">
                {item.formulas.map((formula) => (
                  <li key={formula.slug}>
                    <Link
                      href={`/human/products/${formula.slug}`}
                      className="flex min-h-11 items-center justify-between gap-3 py-1.5"
                    >
                      <span className="flex items-center gap-3 underline underline-offset-4">
                        <FormulaJar src={formula.image} className="h-16 w-10" />
                        {formula.name}
                      </span>
                      <strong className="text-right tabular-nums">
                        {formula.amount}
                      </strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 md:mt-[2.5vw]">
          <Link href="/human/shop" className={primaryButton}>
            Shop by ingredient
          </Link>
          <Link href="/human/compare" className={outlineButton}>
            Compare formulas
          </Link>
        </div>
      </div>
    </section>
  );
}
