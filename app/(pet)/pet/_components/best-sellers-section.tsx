"use client";

import { DailyRoutine } from "@/app/(human)/human/_components/daily-routine";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";

export interface BestSellersSectionProps {
  products: ProductCardData[];
}

const TABS = ["All", "Chews", "Treats", "Oils & drops", "Powder"];

function matchesTab(rawFormat: string, tab: string): boolean {
  const format = rawFormat.toLowerCase();
  switch (tab) {
    case "Chews":
      return format.includes("chew");
    case "Treats":
      return format.includes("treat");
    case "Oils & drops":
      return format.includes("oil") || format.includes("drop");
    case "Powder":
      return format.includes("powder") || format.includes("top-dress");
    default:
      return format === tab.toLowerCase();
  }
}

export function BestSellersSection({ products }: BestSellersSectionProps) {
  return (
    <DailyRoutine
      id="best-sellers"
      title="Daily NMN for every pet"
      products={products}
      tabs={TABS}
      matchesTab={matchesTab}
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
