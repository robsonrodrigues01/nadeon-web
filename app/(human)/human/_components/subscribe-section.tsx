import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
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
      <Image
        src="/heroes/human-subscribe-d.webp"
        alt=""
        width={2172}
        height={724}
        sizes="(max-width: 767px) 200vw, 100vw"
        className="aspect-[1.65] w-full object-cover object-right md:absolute md:inset-0 md:-z-10 md:h-full md:object-[55%_center]"
      />
      <div className="px-[5%] py-8 md:flex md:min-h-[35vw] md:flex-col md:items-start md:justify-center md:py-[3vw]">
        <h2
          id="subscribe-section-title"
          className="font-archivo text-[min(6.6vw,2.5rem)] font-black uppercase leading-tight tracking-tight md:text-[3.32vw]"
        >
          Subscribe &amp; save{discount ? ` ${discount}%` : ""}
        </h2>
        <ol className="mt-3 divide-y divide-fg/25 font-semibold md:w-[40vw] md:text-[max(1rem,1.75vw)]">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex gap-4 py-3 md:gap-[1.9vw] md:py-[.8vw]"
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
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-bold uppercase tracking-wide text-bg-elevated hover:underline md:mt-[1.6vw] md:px-[2.5vw] md:py-[1vw] md:text-[max(.875rem,1.45vw)]"
        >
          Start a subscription{" "}
          <ArrowUpRight aria-hidden="true" className="size-[1.2em]" />
        </Link>
      </div>
    </section>
  );
}
