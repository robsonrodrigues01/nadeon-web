import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  homeGrid,
  itemTitle,
  primaryButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import type { Product } from "@/lib/contracts/catalog";

const cards = [
  {
    name: "Dogs",
    species: "dog",
    formats: "Chews, treats, oils and powder",
    href: "/pet/dogs",
    photo: { src: "/heroes/golden-years-d.webp", width: 1672, height: 941 },
    position: "object-[78%_50%]",
    pack: { src: "/products/golden-years.webp", width: 700, height: 1031 },
  },
  {
    name: "Cats",
    species: "cat",
    formats: "Drops",
    href: "/pet/cats",
    photo: { src: "/heroes/purr-mode-d.webp", width: 1672, height: 941 },
    position: "object-[88%_50%]",
    pack: { src: "/products/purr-mode.webp", width: 700, height: 1850 },
  },
  {
    name: "Horses",
    species: "horse",
    formats: "Top-dress powders",
    href: "/pet/horses",
    photo: { src: "/heroes/horses-d.webp", width: 2172, height: 724 },
    position: "object-[72%_50%]",
    pack: { src: "/products/long-stride.webp", width: 700, height: 751 },
  },
];

export function WhoForSection({
  products,
}: {
  products: Pick<Product, "species">[];
}) {
  return (
    <section aria-labelledby="who-for-heading" className="bg-bg text-fg">
      <div className={`${homeGrid} pt-12 md:pt-[max(3.5rem,4.6vw)]`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="who-for-heading" className={sectionTitle}>
            Who are we shopping for?
          </h2>
          <Link href="/pet/quiz" className={primaryButton}>
            Take the quiz
          </Link>
        </div>
        <ul className="mt-6 -mr-[5.5%] grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-3.5 overflow-x-auto [scrollbar-width:none] md:mr-0 md:mt-[2vw] md:auto-cols-auto md:grid-flow-row md:grid-cols-3 md:gap-[1vw]">
          {cards.map((card) => (
            <li key={card.name} className="snap-start">
              <Link
                href={card.href}
                className="group block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-ui"
              >
                <span className="relative block aspect-square overflow-hidden">
                  <Image
                    src={card.photo.src}
                    width={card.photo.width}
                    height={card.photo.height}
                    alt=""
                    sizes="(min-width: 48rem) 55vw, 150vw"
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none ${card.position}`}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-fg/90 to-transparent px-5 pb-4 pt-20 font-archivo text-[clamp(2rem,3.6vw,5rem)] font-black leading-none tracking-tight text-bg md:px-[1.4vw]">
                    <span className="sr-only">Shop</span> {card.name}
                  </span>
                </span>
                <span className="flex items-center gap-4 pt-3.5">
                  <Image
                    src={card.pack.src}
                    width={card.pack.width}
                    height={card.pack.height}
                    alt=""
                    sizes="4rem"
                    className="h-20 w-14 shrink-0 object-contain"
                  />
                  <span>
                    <span className={`${itemTitle} block`}>
                      {
                        products.filter((p) => p.species === card.species)
                          .length
                      }{" "}
                      formulas
                    </span>
                    <span className="block text-fg-muted">{card.formats}</span>
                  </span>
                  <span className="ml-auto grid size-11 shrink-0 place-items-center rounded-full border border-fg group-hover:bg-accent">
                    <ArrowRight className="size-5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
