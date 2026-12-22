"use server";

import { z } from "zod";
import type { AddCartLineInput } from "@/lib/contracts/cart";
import { catalogProvider } from "@/lib/providers";
import { MAX_JARS_PER_LINE } from "./box-math";

const StartBoxInputSchema = z.object({
  intervalDays: z.number().int().positive(),
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        quantity: z.number().int().min(1).max(MAX_JARS_PER_LINE),
      })
    )
    .min(1)
    .max(20),
});

export type StartBoxResult =
  { ok: true; lines: AddCartLineInput[] } | { ok: false; error: string };

/**
 * Re-resolves every line against the catalog on the server: the client
 * only sends slugs, quantities and a frequency, never variant or plan ids.
 * The cart lives in the browser, so the caller adds the returned lines to it.
 */
export async function startBoxSubscription(
  input: unknown
): Promise<StartBoxResult> {
  const parsed = StartBoxInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Check your selection and try again." };
  }

  const { intervalDays, items } = parsed.data;
  const products = await catalogProvider.getProducts({ line: "human" });

  const lines: AddCartLineInput[] = [];
  for (const item of items) {
    const product = products.find((p) => p.slug === item.slug);
    const variant = product?.variants.find((v) => v.jars === 1);
    const plan = product?.sellingPlans.find(
      (p) => p.intervalDays === intervalDays
    );
    if (!variant || !plan) {
      return { ok: false, error: "Check your selection and try again." };
    }
    lines.push({
      variantId: variant.id,
      quantity: item.quantity,
      sellingPlanId: plan.id,
    });
  }

  return { ok: true, lines };
}
