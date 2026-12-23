import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import type { Product } from "@/lib/contracts/catalog";
import {
  getSubscriptionDiscountPercentage,
  getUniqueSellingPlans,
} from "@/lib/subscriptions/plan-utils";
import styles from "./subscribe-save-section.module.css";

export function SubscribeSaveSection({ products }: { products: Product[] }) {
  const discount = getSubscriptionDiscountPercentage(products);
  const days = new Intl.ListFormat("en", {
    type: "disjunction",
    style: "short",
  }).format(
    getUniqueSellingPlans(products).map((plan) => String(plan.intervalDays))
  );
  const steps = [
    "Choose chews, treats or oils.",
    [discount && `Save ${discount}%`, days && `delivered every ${days} days`]
      .filter(Boolean)
      .join(", ")
      .replace(/^d/, "D")
      .concat("."),
    "Skip, pause or cancel anytime.",
  ].filter((step) => step !== ".");

  return (
    <section
      id="how-it-works"
      aria-labelledby="subscribe-save-heading"
      className="relative isolate scroll-mt-24 bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_12%)] text-fg"
    >
      <picture>
        <source
          media="(width < 48rem)"
          srcSet="/heroes/pet-subscribe-m-box.webp"
        />
        <Image
          src="/heroes/pet-subscribe-d-box.webp"
          alt="French bulldog peeking out of a delivery box with three Nadeon packs"
          width={2172}
          height={724}
          sizes="100vw"
          className="aspect-square w-full object-cover object-[50%_70%] md:absolute md:inset-0 md:-z-10 md:aspect-auto md:h-full md:object-right"
        />
      </picture>
      {/* The dog is its own layer, seen only above the rim of the box. */}
      <picture
        className={`${styles.window} absolute inset-x-0 top-0 block aspect-square overflow-clip md:inset-0 md:-z-10 md:aspect-auto`}
      >
        <source
          media="(width < 48rem)"
          srcSet="/heroes/pet-subscribe-m-dog.webp"
        />
        <Image
          src="/heroes/pet-subscribe-d-dog.webp"
          alt=""
          width={2172}
          height={724}
          sizes="100vw"
          className={`${styles.dog} size-full object-cover object-[50%_70%] md:object-right`}
        />
      </picture>
      <div
        className={`${homeGrid} py-8 md:flex md:min-h-[33.333vw] md:flex-col md:items-start md:justify-center md:py-[2vw]`}
      >
        <h2 id="subscribe-save-heading" className={sectionTitle}>
          Never run out
        </h2>
        <ol className="mt-3 divide-y divide-fg/25 font-semibold md:w-[37vw] lg:text-[clamp(1rem,.75rem+.6vw,1.8rem)]">
          {steps.map((step) => (
            <li key={step} className="py-3 md:py-[.8vw]">
              {step}
            </li>
          ))}
        </ol>
        <Link
          href="/pet/subscribe"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-fg px-6 py-3 text-sm font-bold uppercase tracking-wide text-bg-elevated hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui lg:mt-[1.4vw] lg:px-[1.75em] lg:text-[clamp(.875rem,.5rem+.5vw,1.5rem)]"
        >
          Build a subscription
        </Link>
      </div>
    </section>
  );
}
