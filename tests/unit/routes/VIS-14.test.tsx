// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Compare from "@/app/(human)/human/compare/page";
import Human from "@/app/(human)/human/build-your-box/page";
import Pet from "@/app/(pet)/pet/build-your-box/page";
import { catalogProvider } from "@/lib/providers";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it.each([
  [Compare, "human"],
  [Human, "human"],
  [Pet, "pet"],
] as const)("renders catalog covers in %s", async (Page, line) => {
  const products = await catalogProvider.getProducts({ line });
  const product = products.find(
    (p) => line === "human" || p.species === "dog"
  )!;
  const { container } = render(await Page());
  const photo = Array.from(container.querySelectorAll("img")).find((img) =>
    decodeURIComponent(img.src).includes(product.images[0])
  );
  expect(photo?.alt).toBe("");
  cleanup();
  vi.spyOn(catalogProvider, "getProducts").mockResolvedValueOnce(
    products.map((p) => ({ ...p, images: ["/renders/placeholder.svg"] }))
  );
  render(await Page());
  expect(screen.getAllByText(product.name).length).toBeGreaterThan(0);
  expect(document.querySelector('img[src*="placeholder"]')).toBeNull();
});
