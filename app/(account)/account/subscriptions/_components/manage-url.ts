import { getLiveProviderKeys } from "@/lib/providers";
import { getSubscriptionManageUrl } from "@/lib/providers/live/subscription";

/**
 * Link to the Shopify account for actions the live API cannot do. Null in
 * mock mode (the site does everything itself) or when the shop is not configured.
 */
export function manageOnShopifyUrl(): string | null {
  return getLiveProviderKeys().has("subscription")
    ? getSubscriptionManageUrl()
    : null;
}
