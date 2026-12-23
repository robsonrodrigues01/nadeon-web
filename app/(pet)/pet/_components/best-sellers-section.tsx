"use client";

import { DailyRoutine } from "@/app/(human)/human/_components/daily-routine";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";

export interface BestSellersSectionProps {
  products: ProductCardData[];
}

const NEEDS = ["Joints", "Calm", "Skin & coat"];

/** The catalog opens the technical name with the need: "Joints · NMN 50 mg". */
function matchesNeed(
  { technicalName, species }: ProductCardData,
  tab: string
): boolean {
  const need = NEEDS.find((name) => technicalName.startsWith(name));
  // Same rule as the Dogs page: every other dog formula is for longevity.
  return tab === "Longevity" ? !need && species === "dog" : need === tab;
}

export function BestSellersSection({ products }: BestSellersSectionProps) {
  return (
    <DailyRoutine
      id="best-sellers"
      title="Daily NMN for every pet"
      products={products}
      tabs={["All", "Longevity", ...NEEDS]}
      matchesTab={matchesNeed}
      quiz={{
        href: "/pet/quiz",
        label: "Find the right formula",
        text: "Answer a few questions about your pet and get a formula.",
        photo: "/products/shine-on-6.webp",
        crop: "object-[8%_30%] sm:object-[85%_30%]",
      }}
    />
  );
}
