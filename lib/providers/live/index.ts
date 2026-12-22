/* eslint-disable @typescript-eslint/no-unused-vars */
import type {
  CatalogFilter,
  CatalogProvider,
  CatalogSort,
  Collection,
  Kit,
  Product,
  ProductLine,
} from "@/lib/contracts/catalog";
import type {
  AccountProvider,
  Address,
  CustomerProfile,
  GuestOrderLookupInput,
  Order,
  GuestOrderTracking,
  OrderLine,
  Pet,
  PetInput,
  PetProfileProvider,
  ProfileInput,
  Session,
} from "@/lib/contracts/account";
import type {
  Review,
  ReviewSummary,
  ReviewsFilter,
  ReviewsProvider,
  SubmitReviewInput,
} from "@/lib/contracts/reviews";
import type { LabLot, LabsFilter, LabsProvider } from "@/lib/contracts/labs";
import type { Campaign, CampaignConfig } from "@/lib/contracts/campaign";
import type { ContentProvider } from "@/lib/contracts/content";
import type { OffersProvider } from "@/lib/contracts/offers";
import type { StoreLocatorProvider } from "@/lib/contracts/store-locator";
import type { WholesaleProvider } from "@/lib/contracts/wholesale";
import {
  LiveCartProvider,
  NOT_IMPLEMENTED_MSG,
  liveCartProvider,
  liveGiftCardProvider,
  liveStub,
} from "./browser";
import { LiveAccountProvider } from "./account";
import { LiveCatalogProvider } from "./catalog";
import { LiveEmailPreferencesProvider } from "./email-preferences";
import { LiveFormsProvider } from "./forms";
import { LiveSubscriptionProvider } from "./subscription";

export {
  LiveAccountProvider,
  LiveCartProvider,
  liveCartProvider,
  liveGiftCardProvider,
  LiveCatalogProvider,
  LiveFormsProvider,
  LiveSubscriptionProvider,
};

export class LiveReviewsProvider implements ReviewsProvider {
  async list(
    _filter?: ReviewsFilter
  ): Promise<{ reviews: Review[]; total: number }> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
  async summary(_productSlug: string): Promise<ReviewSummary> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
  async submit(_payload: SubmitReviewInput): Promise<Review> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
}

export class LiveLabsProvider implements LabsProvider {
  async findLot(_lotNumber: string): Promise<LabLot | null> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
  async listLots(_filter?: LabsFilter): Promise<LabLot[]> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
}

export class LiveCampaignConfig implements CampaignConfig {
  async getActiveCampaign(): Promise<Campaign | null> {
    throw new Error(NOT_IMPLEMENTED_MSG);
  }
}

export const liveCatalogProvider = new LiveCatalogProvider();
export const liveAccountProvider = new LiveAccountProvider();
export const liveSubscriptionProvider = new LiveSubscriptionProvider();
export const liveReviewsProvider = new LiveReviewsProvider();
export const liveFormsProvider = new LiveFormsProvider();
export const liveLabsProvider = new LiveLabsProvider();
export const liveCampaignConfig = new LiveCampaignConfig();
export const liveContentProvider = liveStub<ContentProvider>("contentProvider");
export const liveEmailPreferencesProvider = new LiveEmailPreferencesProvider(
  liveAccountProvider
);
export const liveOffersProvider = liveStub<OffersProvider>("offersProvider");
export const liveStoreLocatorProvider = liveStub<StoreLocatorProvider>(
  "storeLocatorProvider"
);
export const liveWholesaleProvider =
  liveStub<WholesaleProvider>("wholesaleProvider");
