/** @vitest-environment jsdom */
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { AgeBands } from "@/app/(human)/human/_components/age-bands";
import { HowItWorks } from "@/app/(human)/human/_components/how-it-works";

it("sizes portraits for one desktop column and the shared pathway for all three", () => {
  const page = render(
    <>
      <AgeBands />
      <HowItWorks />
    </>
  );
  for (const [name, width] of [
    ["Shop by age", "30vw"],
    ["From NMN to cell energy", "90vw"],
  ]) {
    const region = page.getByRole("region", { name });
    const images = region.querySelectorAll('img[alt=""]');
    expect(images).toHaveLength(3);
    for (const image of images) {
      expect(image.getAttribute("sizes")?.split(",")[0]).toBe(
        `(min-width: 48rem) ${width}`
      );
    }
  }
});
