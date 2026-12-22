"use client";

import Link from "next/link";
import { DailyRoutine } from "@/app/(human)/human/_components/daily-routine";
import {
  itemTitle,
  outlineButton,
  sectionText,
} from "@/app/(human)/human/_components/home-grid";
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
      eyebrow=""
      title="Daily NMN for every pet"
      products={products}
      tabs={TABS}
      matchesTab={matchesTab}
      callout={
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-fg/25 pt-6">
          <div>
            <h3 className={itemTitle}>Not sure where to start?</h3>
            <p className={`${sectionText} text-fg-muted`}>
              Answer a few questions about your pet and get a formula.
            </p>
          </div>
          <Link href="/pet/quiz" className={outlineButton}>
            Find the right formula
          </Link>
        </div>
      }
    />
  );
}
