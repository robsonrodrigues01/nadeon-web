"use server";

import { GiftCardPurchaseInputSchema } from "@/lib/contracts/gift-card";
import { GIFT_CARD_ENABLED } from "@/lib/launch";
import { giftCardProvider } from "@/lib/providers";

export async function prepareGiftCardPurchase(input: unknown) {
  if (!GIFT_CARD_ENABLED) throw new Error("Gift cards are not available.");
  const parsed = GiftCardPurchaseInputSchema.parse(input);
  return giftCardProvider.preparePurchase(parsed);
}
