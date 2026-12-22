// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Hero } from "@/app/(human)/human/_components/hero";
import { AgeBands } from "@/app/(human)/human/_components/age-bands";
import { ProductGallery } from "@/components/commerce/product-gallery";
import { mockCatalogProvider } from "@/lib/providers/mock/catalog";

afterEach(cleanup);

function expectContainedFillImage(image: HTMLElement) {
  expect(image.dataset.nimg).toBe("fill");
  expect(image.getAttribute("width")).toBeNull();
  expect(image.getAttribute("height")).toBeNull();
  expect(image.style.width).toBe("100%");
  expect(image.style.height).toBe("100%");
  expect(image.className).toContain("object-contain");
  expect(image.parentElement?.className).toContain("relative");
  expect(image.getAttribute("sizes")).toBeTruthy();
}

describe("W4-18 image aspect ratios", () => {
  it("renders the Human hero photo with a full-bleed desktop panorama", () => {
    render(<Hero />);

    const photo = screen.getByRole("img", { name: /BioHack jar/i });
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(photo.getAttribute("src")).toContain("biohack-water.webp");
    const mobile = photo.closest("picture")?.querySelector("source");
    expect(mobile?.media).toBe("(width < 40rem)");
    expect(mobile?.srcset).toContain("biohack-portrait.webp");
    expect(mobile?.sizes).toContain("100vw");
    expect(photo.className).toContain("object-contain");
    expect(
      document.querySelector("img[data-banner-subject]")?.className
    ).toContain("object-contain");
    expect(photo.getAttribute("sizes")).toContain("100vw");
  });

  it("renders the Human age-band product art into a ratio-preserving box", () => {
    render(<AgeBands />);

    expectContainedFillImage(
      screen.getByRole("img", { name: "Full Charge - NMN 4-in-1" })
    );
  });

  it("renders the Pet product gallery art in a sized aspect-ratio box", async () => {
    const product = await mockCatalogProvider.getProduct("more-good-years");
    expect(product).not.toBeNull();
    render(<ProductGallery product={product!} />);
    const image = screen.getByRole("img", {
      name: "More Good Time pack",
    });

    expectContainedFillImage(image);
    expect(image.getAttribute("sizes")).toContain("100vw");
    expect(image.parentElement?.className).toContain("aspect-square");
  });
});
