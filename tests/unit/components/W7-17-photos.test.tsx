// @vitest-environment jsdom
import {
  act,
  cleanup,
  render,
  screen,
  fireEvent,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { ProductGallery } from "@/components/commerce/product-gallery";
import type { Product } from "@/lib/contracts/catalog";
const product = {
  name: "Sample",
  images: ["/a.png", "/b.png", "/c.png"],
} as Product;
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("advances every three seconds, loops and respects a manual photo selection", () => {
  vi.useFakeTimers();
  render(<ProductGallery product={product} />);
  const tabs = screen.getAllByRole("tab");
  function advance(ms: number, index: number) {
    act(() => vi.advanceTimersByTime(ms));
    expect(tabs[index].getAttribute("aria-selected")).toBe("true");
  }
  advance(2999, 0);
  advance(1, 1);
  advance(6000, 0);
  fireEvent.click(tabs[2]);
  advance(3000, 2);
});
