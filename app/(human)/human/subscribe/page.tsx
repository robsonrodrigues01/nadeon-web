import React from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { catalogProvider } from "@/lib/providers";
import {
  buildMetadata,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  JsonLd,
} from "@/lib/seo";
import { MARKET_COOKIE_NAME } from "@/lib/market/cookies";
import { getDefaultMarket, getMarket } from "@/lib/market/markets";

import { Hero } from "./_components/hero";
import { FaqAccordion } from "../_components/faq-accordion";
import { toBoxProducts } from "../build-your-box/_components/box-math";
import { SavingsPicker } from "./_components/savings-picker";
import { FlexibilitySection } from "./_components/flexibility-section";
import { getSubscribeFaqs } from "./_components/subscribe-faq-data";
import { BottomCta } from "./_components/bottom-cta";
import {
  getSubscriptionDiscountPercentage,
  getUniqueSellingPlans,
} from "@/lib/subscriptions/plan-utils";

export async function generateMetadata(): Promise<Metadata> {
  let discountPercentage: number | null = null;
  try {
    const products = await catalogProvider.getProducts({ line: "human" });
    discountPercentage = getSubscriptionDiscountPercentage(products);
  } catch {
    discountPercentage = null;
  }

  const title = discountPercentage
    ? `Subscribe & Save ${discountPercentage}% | Nadeon Human`
    : `Subscribe & Save | Nadeon Human`;
  const description = discountPercentage
    ? `Your daily NMN and NAD+, delivered on your schedule. Save ${discountPercentage}% on every box with free shipping and full flexibility.`
    : `Your daily NMN and NAD+, delivered on your schedule. Save on every box with free shipping and full flexibility.`;

  return buildMetadata({
    title,
    description,
    pathname: "/human/subscribe",
  });
}

export default async function SubscribePage() {
  let market = getDefaultMarket();
  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(MARKET_COOKIE_NAME)?.value;
    const found = getMarket(cookieVal);
    if (found) {
      market = found;
    }
  } catch {
    market = getDefaultMarket();
  }

  const products = await catalogProvider.getProducts({ line: "human" });
  const discountPercentage = getSubscriptionDiscountPercentage(products);
  const intervals = getUniqueSellingPlans(products).map((p) => p.intervalDays);
  const faqs = getSubscribeFaqs(discountPercentage);

  const breadcrumbsLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Human", url: "/human" },
    { name: "Subscribe", url: "/human/subscribe" },
  ]);
  const faqLd = buildFaqJsonLd(faqs);

  return (
    <main id="main-content" className="flex-1 bg-bg text-fg" tabIndex={-1}>
      <JsonLd data={{ ...breadcrumbsLd }} id="breadcrumb-jsonld" />
      <JsonLd data={{ ...faqLd }} id="faq-jsonld" />
      <Hero products={products} discountPercentage={discountPercentage} />
      <SavingsPicker
        products={toBoxProducts(products)}
        intervals={intervals}
        market={market}
      />
      <FlexibilitySection />
      <FaqAccordion
        title="Subscription FAQ"
        faqs={faqs}
        photo={{
          src: "/heroes/subscribe-kitchen.webp",
          alt: "Woman at a kitchen table taking a jar of Prime out of a delivery box",
        }}
      />
      <BottomCta discountPercentage={discountPercentage} />
    </main>
  );
}
