/** @vitest-environment jsdom */
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { IngredientsSection } from "@/app/(human)/human/_components/ingredients-section";
import { LabelComparison } from "@/app/(human)/human/_components/label-comparison";

it("requests full mobile and proportional desktop images for ingredients and the label", () => {
  const page = render(
    <>
      <IngredientsSection />
      <LabelComparison />
    </>
  );
  const ingredients = page.getByRole("region", { name: /what goes in/i });
  expect(ingredients.querySelector("img")?.sizes).toBe(
    "(min-width: 64rem) 31.5vw, 90vw"
  );
  expect(
    page.getByAltText(/BioHack Supplement Facts/i).getAttribute("sizes")
  ).toBe("(min-width: 48rem) 42.3vw, 90vw");
});
