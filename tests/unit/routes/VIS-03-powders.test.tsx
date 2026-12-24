// @vitest-environment jsdom
import { it, expect, afterEach, vi } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import { catalogProvider } from "@/lib/providers";
import Page from "@/app/(human)/human/shop/[format]/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/human/shop/powders",
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function powders() {
  render(
    await Page({
      params: Promise.resolve({ format: "powders" }),
      searchParams: Promise.resolve({}),
    })
  );
  return within(screen.getByRole("heading", { level: 1 }).closest("section")!);
}

it("shows available powder packs without substituting BioHack capsules", async () => {
  const hero = await powders();
  expect(
    hero.getAllByRole("img").map((img) => img.getAttribute("alt"))
  ).toEqual(["BioHack Powder pack", "Glow pack", "Prime pack"]);
  expect(
    hero.getByRole("link", { name: /Capsules/ }).getAttribute("href")
  ).toBe("/human/shop/capsules");
});

it.each([true, false])(
  "prioritizes BioHack Powder only with a cover (%s)",
  async (hasCover) => {
    const collection = await catalogProvider.getCollection("human", {
      line: "human",
      format: "Powders",
    });
    const products = collection!.products.filter(
      (product) => product.slug !== "biohack-powder"
    );
    vi.spyOn(catalogProvider, "getCollection").mockResolvedValueOnce({
      ...collection!,
      products: [
        ...products,
        {
          ...products[0],
          slug: "biohack-powder",
          handle: "biohack-powder",
          name: "BioHack Powder",
          images: hasCover ? ["/products/biohack-powder.webp"] : [],
          imageAlts: ["BioHack Powder pack"],
        },
      ],
    });
    const hero = await powders();
    expect(
      hero.getAllByRole("img").map((img) => img.getAttribute("alt"))
    ).toEqual(
      hasCover
        ? ["BioHack Powder pack", "Glow pack", "Prime pack"]
        : ["Glow and Prime with a gold scoop"]
    );
  }
);
