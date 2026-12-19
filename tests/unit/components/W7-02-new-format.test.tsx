// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { getShopFormats } from "@/app/(human)/human/shop/[format]/_components/format-config";
import { BestSellersSection } from "@/app/(pet)/pet/_components/best-sellers-section";
import { mockCatalogProvider } from "@/lib/providers/mock/catalog";

afterEach(cleanup);

it("gives a new human format its own shop page and leaves known ones alone", () => {
  const formats = getShopFormats([
    { format: "Capsules" },
    { format: "Gummies" },
  ]);
  expect(formats.map((f) => f.slug)).toEqual([
    "capsules",
    "powders",
    "tinctures",
    "gummies",
  ]);
});

it("gives a new pet format its own tab", async () => {
  const [dog] = await mockCatalogProvider.getProducts({ species: "dog" });
  render(
    <BestSellersSection
      products={[{ ...dog, name: "New Paste", format: "Paste" }]}
    />
  );
  fireEvent.click(screen.getByRole("tab", { name: /paste/i }));
  expect(screen.getAllByText("New Paste").length).toBeGreaterThan(0);
});
