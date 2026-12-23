import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { MobileSource } from "./mobile-source";
import { homeGrid } from "./home-grid";
import { Seen } from "@/components/seen";
import styles from "./subscribe-section.module.css";
import Link from "next/link";
import type { Product } from "@/lib/contracts/catalog";
import { KITS_ENABLED } from "@/lib/launch";
import {
  getSubscriptionDiscountPercentage,
  getUniqueSellingPlans,
} from "@/lib/subscriptions/plan-utils";

export function SubscribeSection({ products }: { products: Product[] }) {
  const discount = getSubscriptionDiscountPercentage(products);
  const intervals = getUniqueSellingPlans(products).map((plan) =>
    String(plan.intervalDays)
  );
  const days = new Intl.ListFormat("en", {
    type: "disjunction",
    style: "short",
  }).format(intervals);
  const steps = [
    KITS_ENABLED ? "Choose your formula or bundle." : "Choose your formula.",
    days
      ? `Get deliveries every ${days} days.`
      : "Choose your delivery schedule.",
    "Skip, pause or cancel anytime.",
  ];

  return (
    <section
      id="subscribe"
      aria-labelledby="subscribe-section-title"
      className="relative isolate scroll-mt-24 bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_12%)] text-fg"
    >
      <picture>
        <MobileSource
          media="(width < 48rem)"
          src="/heroes/human-subscribe-m.webp"
        />
        <Image
          src="/heroes/human-subscribe-d.webp"
          alt=""
          width={2172}
          height={724}
          sizes="100vw"
          className="aspect-[1.15] w-full object-cover object-[center_65%] md:aspect-[1.65] md:object-right lg:absolute lg:inset-0 lg:-z-10 lg:h-full lg:object-center"
        />
      </picture>
      <Seen
        aria-hidden="true"
        className={`${styles.shine} pointer-events-none absolute inset-x-0 top-0 aspect-[1.15] overflow-hidden mix-blend-overlay md:aspect-[1.65] lg:-z-10 lg:aspect-auto lg:h-full`}
      />
      <div
        className={`${homeGrid} py-8 lg:flex lg:min-h-[33.333vw] lg:flex-col lg:items-start lg:justify-center lg:py-[2vw]`}
      >
        <h2
          id="subscribe-section-title"
          className="font-archivo text-[clamp(1.5rem,1rem+3vw,2.5rem)] font-black uppercase leading-tight tracking-tight lg:max-w-[44vw] lg:text-[clamp(2rem,0.625rem+2.25vw,5rem)]"
        >
          Subscribe &amp; save{discount ? ` ${discount}%` : ""}
        </h2>
        <ol className="mt-3 divide-y divide-fg/25 font-semibold max-w-[45ch] lg:w-[40vw] lg:text-[clamp(1rem,0.75rem+0.8vw,2rem)]">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex gap-4 py-3 lg:gap-[1.9vw] lg:py-[.8vw]"
            >
              <span
                aria-hidden="true"
                className="font-archivo font-black text-accent-text"
              >
                0{index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <Link
          href="/human/subscribe"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-bold uppercase tracking-wide text-bg-elevated hover:underline lg:mt-[1.6vw] lg:px-[2.5vw] lg:py-[1vw] lg:text-[clamp(.875rem,.625rem+.65vw,1.5rem)]"
        >
          Start a subscription{" "}
          <ArrowUpRight aria-hidden="true" className="size-[1.2em]" />
        </Link>
      </div>
    </section>
  );
}
