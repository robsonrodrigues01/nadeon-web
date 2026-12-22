import React from "react";
import type { Metadata } from "next";
import { catalogProvider, labsProvider } from "@/lib/providers";
import {
  buildMetadata,
  buildFaqJsonLd,
  buildBreadcrumbJsonLd,
  JsonLd,
} from "@/lib/seo";
import { PET_FAQS } from "./_components/faq-data";
import {
  HeroCarousel,
  WhoForSection,
  BestSellersSection,
  ShopByNeedSection,
  DoseByWeightSection,
  WhyNmnSection,
  ChewOrOilSection,
  WhatToExpectSection,
  QualityInNumbersSection,
  SubscribeSaveSection,
  JournalSection,
  AndForYouSection,
  FaqSection,
  BottomCtaBanner,
} from "./_components";
import { toProductCardData } from "@/components/commerce/product-card/product-card-data";

export const metadata: Metadata = buildMetadata({
  title: "Nadeon Pet | Cellular Longevity for Dogs, Cats & Horses",
  description:
    "Tasty soft chews, treats, oils and drops with NMN, made in small numbered lots in Clifton, New Jersey.",
  pathname: "/pet",
});

export default async function PetPage() {
  const [petProducts, lots] = await Promise.all([
    catalogProvider.getProducts({ line: "pet" }),
    labsProvider.listLots(),
  ]);

  const faqSchema = buildFaqJsonLd(PET_FAQS);
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Pet", url: "/pet" },
  ]);

  return (
    <>
      <JsonLd
        data={faqSchema as unknown as Record<string, unknown>}
        id="pet-faq-jsonld"
      />
      <JsonLd
        data={breadcrumbSchema as unknown as Record<string, unknown>}
        id="pet-breadcrumb-jsonld"
      />

      <main
        id="main-content"
        className="flex-1 w-full bg-bg text-fg"
        tabIndex={-1}
      >
        <HeroCarousel />
        <WhoForSection products={petProducts} />
        <BestSellersSection products={petProducts.map(toProductCardData)} />
        <ShopByNeedSection />
        <DoseByWeightSection />
        <WhyNmnSection />
        <ChewOrOilSection />
        <WhatToExpectSection />
        <QualityInNumbersSection
          hasReports={lots.some(
            (lot) => lot.coaUrl && lot.status !== "pending"
          )}
        />
        <SubscribeSaveSection products={petProducts} />
        <JournalSection />
        <AndForYouSection />
        <FaqSection />
        {/* The pet footer carries the FDA, animal use and equine notices. */}
        <BottomCtaBanner />
      </main>
    </>
  );
}
