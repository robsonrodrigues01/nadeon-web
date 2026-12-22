import type { SellingPlan } from "@/lib/contracts/catalog";

export interface ShopifySellingPlanNode {
  id: string;
  name: string;
  options?: Array<{ name: string; value: string }>;
  priceAdjustments?: Array<{
    adjustmentValue?: {
      adjustmentPercentage?: number;
    };
  }>;
}

function parseIntervalDays(
  name: string,
  options?: { name: string; value: string }[]
): number {
  const combined = [
    name,
    ...(options?.map((o) => `${o.name}: ${o.value}`) ?? []),
  ].join(" ");

  const monthMatch = combined.match(/(\d+)\s*months?/i);
  if (monthMatch) {
    return Number(monthMatch[1]) * 30;
  }

  const weekMatch = combined.match(/(\d+)\s*weeks?/i);
  if (weekMatch) {
    return Number(weekMatch[1]) * 7;
  }

  const dayMatch = combined.match(/(\d+)\s*days?/i);
  if (dayMatch) {
    return Number(dayMatch[1]);
  }

  const freqOpt = options?.find((o) =>
    /frequency|delivery/i.test(o.name)
  )?.value;
  if (freqOpt) {
    const digits = freqOpt.match(/\d+/);
    if (digits) return Number(digits[0]);
  }

  return 30;
}

export function toSellingPlan(plan: ShopifySellingPlanNode): SellingPlan {
  const percentage =
    plan.priceAdjustments?.[0]?.adjustmentValue?.adjustmentPercentage;
  return {
    id: plan.id,
    name: plan.name,
    intervalDays: parseIntervalDays(plan.name, plan.options),
    discountPercentage: typeof percentage === "number" ? percentage : 0,
  };
}
