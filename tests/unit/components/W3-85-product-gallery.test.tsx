// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProductGallery } from "@/components/commerce/product-gallery";
import type { Product } from "@/lib/contracts/catalog";

const product = {
  name: "Test product",
  images: ["/a.png", "/b.png", "/c.png"],
  imageAlts: ["Front of the pack", "", "Label"],
} as Product;

describe("Product gallery keyboard tabs", () => {
  afterEach(cleanup);

  it("uses one tab stop and moves selection and focus with arrow keys", () => {
    render(<ProductGallery product={product} />);
    const tabs = screen.getAllByRole("tab");

    expect(tabs[0].getAttribute("tabindex")).toBe("0");
    expect(
      tabs.slice(1).every((tab) => tab.getAttribute("tabindex") === "-1")
    ).toBe(true);

    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(tabs[0].getAttribute("tabindex")).toBe("-1");

    fireEvent.keyDown(tabs[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tabs[0]);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  });

  it("shows every product photo, with a fallback alt when the store has none", () => {
    render(<ProductGallery product={product} />);
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "Front of the pack" })).toBeTruthy();

    fireEvent.click(
      screen.getByRole("tab", { name: "Test product, photo 2 of 3" })
    );
    expect(
      screen
        .getByRole("img", { name: "Test product, photo 2 of 3" })
        .getAttribute("src")
    ).toContain("b.png");
  });

  it("hides the thumbnails when there is a single photo", () => {
    render(<ProductGallery product={{ ...product, images: ["/a.png"] }} />);
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
  });
});
