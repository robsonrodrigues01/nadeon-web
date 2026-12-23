import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Seen } from "@/components/seen";
import styles from "./shop-by-need-section.module.css";
import {
  homeGrid,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const needs = [
  {
    title: "Longevity",
    description: "NMN, CoQ10 and omega-3 for senior dogs",
    slug: "more-good-years",
    color:
      "bg-[color-mix(in_srgb,color-mix(in_srgb,var(--color-product-mint),var(--color-product-amber)_35%)_50%,var(--bg-elevated))]",
  },
  {
    title: "Joints",
    description: "Glucosamine, MSM and NMN",
    slug: "golden-years",
    color:
      "bg-[color-mix(in_srgb,var(--color-product-amber)_65%,var(--bg-elevated))]",
  },
  {
    title: "Calm",
    description: "L-theanine and chamomile",
    slug: "still-sharp",
    color:
      "bg-[color-mix(in_srgb,var(--color-product-sky)_50%,var(--bg-elevated))]",
  },
  {
    title: "Skin & coat",
    description: "Salmon oil, biotin and zinc",
    slug: "shine-on",
    color:
      "bg-[color-mix(in_srgb,var(--color-product-coral)_50%,var(--bg-elevated))]",
  },
];

export function ShopByNeedSection() {
  return (
    <section aria-labelledby="shop-by-need-heading" className="bg-bg text-fg">
      <div className={`${homeGrid} py-12 md:py-[max(3.5rem,4.6vw)]`}>
        <h2 id="shop-by-need-heading" className={sectionTitle}>
          What does your dog need?
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-2.5 md:mt-[2vw] lg:grid-cols-4 lg:gap-[1vw]">
          {needs.map((need, i) => (
            <li key={need.slug}>
              <Link
                href={`/pet/products/${need.slug}`}
                className={`group flex h-full flex-col overflow-hidden px-4 pb-4 pt-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui md:px-[2vw] md:pb-[1.8vw] md:pt-[2.2vw] ${need.color}`}
              >
                <h3 className="font-archivo text-[clamp(1.25rem,.7rem+1.6vw,3.2rem)] font-black uppercase leading-none tracking-tight">
                  {need.title}
                </h3>
                <p className="mb-4 mt-2.5 text-[clamp(.9375rem,.75rem+.35vw,1.4rem)] leading-snug">
                  {need.description}
                </p>
                <Seen
                  className="relative mx-auto mt-auto aspect-[700/1031] h-[50vw] max-w-full md:h-[36vw] lg:h-[25vw]"
                  style={{ "--wait": `${i * 180}ms` } as CSSProperties}
                >
                  <Image
                    src={`/products/${need.slug}.webp`}
                    alt=""
                    width={700}
                    height={1031}
                    sizes="(min-width: 64rem) 20vw, 40vw"
                    className={`${styles.pack} h-full w-full object-contain transition-transform duration-500 ease-out group-hover:-translate-y-2 motion-reduce:transition-none`}
                  />
                  {["left", "right", "front"].map((spot) => (
                    <Image
                      key={spot}
                      src="/heroes/pet-pathway-chew.webp"
                      alt=""
                      width={331}
                      height={326}
                      sizes="(min-width: 64rem) 5vw, 9vw"
                      className={`${styles.chew} ${styles[spot]}`}
                    />
                  ))}
                </Seen>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
