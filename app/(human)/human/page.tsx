import React from "react";
import type { Metadata } from "next";
import { catalogProvider, labsProvider } from "@/lib/providers";
import {
  buildMetadata,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  JsonLd,
} from "@/lib/seo";

import { Hero } from "./_components/hero";
import { DailyRoutine } from "./_components/daily-routine";
import { AgeBands } from "./_components/age-bands";
import { HowItWorks } from "./_components/how-it-works";
import { IngredientsSection } from "./_components/ingredients-section";
import { LabelComparison } from "./_components/label-comparison";
import { WhatToExpect } from "./_components/what-to-expect";
import { BundleSection } from "./_components/bundle-section";
import { SubscribeSection } from "./_components/subscribe-section";
import { LabResultsSection } from "./_components/lab-results-section";
import { OurStory } from "./_components/our-story";
import { JournalSection } from "./_components/journal-section";
import { FaqAccordion } from "./_components/faq-accordion";
import { HUMAN_FAQS } from "./_components/faqs-data";
import { KITS_ENABLED, NEWSLETTER_ENABLED } from "@/lib/launch";
import { buildKitLines } from "./_components/kit-lines";
import { CrossLineBanner } from "./_components/cross-line-banner";
import { BottomCta } from "./_components/bottom-cta";
import { toProductCardData } from "@/components/commerce/product-card/product-card-data";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Nadeon Human | Cellular Longevity & Energy",
    description:
      "Clean NMN and NAD+ formulas, tested lot by lot in our Clifton, New Jersey lab.",
    pathname: "/human",
  });
}

export default async function HumanPage() {
  const [products, energyDuoKit, lots] = await Promise.all([
    catalogProvider.getProducts({ line: "human" }),
    KITS_ENABLED ? catalogProvider.getKit("energy-duo") : null,
    labsProvider.listLots(),
  ]);

  const photos = Object.fromEntries(products.map((p) => [p.slug, p.images]));
  const kitLines = buildKitLines(energyDuoKit, products);
  const breadcrumbsLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Human", url: "/human" },
  ]);
  const faqLd = buildFaqJsonLd(HUMAN_FAQS);

  return (
    <>
      <JsonLd data={{ ...breadcrumbsLd }} id="breadcrumb-jsonld" />
      <JsonLd data={{ ...faqLd }} id="faq-jsonld" />
      <main
        id="main-content"
        className="flex-1 max-[320px]:wrap-anywhere"
        tabIndex={-1}
      >
        <Hero
          hasDayShift={products.some((p) => p.slug === "day-shift")}
          hasNightShift={products.some((p) => p.slug === "night-shift")}
        />
        <DailyRoutine
          id="daily-routine"
          title="Build your daily routine"
          products={products.map(toProductCardData)}
          tabs={["All", "Capsules", "Powders", "Tinctures"]}
          quiz={{
            href: "/human/quiz",
            label: "Take the quiz",
            text: `Answer 5 questions and get your routine${NEWSLETTER_ENABLED ? ", plus 10% off" : ""}.`,
            photo: "/products/glow-6.webp",
            crop: "object-[8%_30%] sm:object-[32%_30%]",
          }}
        />
        <AgeBands />
        <HowItWorks />
        <IngredientsSection />
        <LabelComparison />
        <WhatToExpect />
        <OurStory />
        {KITS_ENABLED && (
          <BundleSection
            photos={photos}
            kit={energyDuoKit}
            kitLines={kitLines}
          />
        )}
        <SubscribeSection products={products} />
        <LabResultsSection
          hasReports={lots.some(
            (lot) => lot.coaUrl && lot.status !== "pending"
          )}
        />
        <JournalSection />
        <CrossLineBanner />
        <FaqAccordion />
        <BottomCta />
      </main>
    </>
  );
}
