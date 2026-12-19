import { describe, expect, it } from "vitest";
import IngredientsPage from "@/app/(shared)/ingredients/page";
import OfferPage from "@/app/(shared)/offers/[oferta]/page";
import BenefitCollectionPage from "@/app/(pet)/pet/benefit/[beneficio]/page";
import ConcernPage from "@/app/(pet)/pet/concern/[problema]/page";
import {
  HUMAN_FOOTER_COLUMNS,
  PET_FOOTER_COLUMNS,
} from "@/components/layout/footer/footer-data";

describe("W7-01 pages without real content stay hidden", () => {
  it.each([
    ["/ingredients", () => IngredientsPage()],
    [
      "/offers/model",
      () => OfferPage({ params: Promise.resolve({ oferta: "model" }) }),
    ],
    [
      "/pet/benefit/mobility",
      () =>
        BenefitCollectionPage({
          params: Promise.resolve({ beneficio: "mobility" }),
        }),
    ],
    [
      "/pet/concern/arthritis",
      () =>
        ConcernPage({
          params: Promise.resolve({ problema: "arthritis" }),
          searchParams: Promise.resolve({}),
        }),
    ],
  ])("%s returns 404", async (_route, build) => {
    await expect(build()).rejects.toThrow(/NOT_FOUND|404/);
  });

  it("footer has no link to /ingredients", () => {
    const hrefs = JSON.stringify([HUMAN_FOOTER_COLUMNS, PET_FOOTER_COLUMNS]);
    expect(hrefs).not.toContain('"/ingredients"');
  });
});
