/** @vitest-environment jsdom */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { IngredientsSection } from "@/app/(human)/human/_components/ingredients-section";
import { LabelComparison } from "@/app/(human)/human/_components/label-comparison";

afterEach(cleanup);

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

it("describes only the label detail under the magnifier", () => {
  const page = render(<LabelComparison />);
  fireEvent.click(page.getByRole("button", { name: /lot number/i }));
  expect(page.getAllByRole("img")).toHaveLength(1);
  expect(page.getByRole("img").getAttribute("alt")).toMatch(/LOT and EXP/);
});

it("never loads the label crop that shows the business address", () => {
  const page = render(<LabelComparison />);
  expect(page.container.innerHTML).not.toContain("biohack-testing");
  fireEvent.click(page.getByRole("button", { name: /facility/i }));
  expect(page.getByRole("img").getAttribute("alt")).toMatch(/Made in USA/);
});
