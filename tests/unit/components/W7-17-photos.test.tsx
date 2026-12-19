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
  vi.restoreAllMocks();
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

import {
  PhotoPlayback,
  ProductPhoto,
} from "@/components/commerce/product-photo";
it("pauses and resumes the visible cards and gallery together", () => {
  vi.useFakeTimers();
  render(
    <>
      <ProductPhoto
        images={product.images}
        src="/a.png"
        width={100}
        height={100}
        sizes="100px"
        alt="Card"
      />
      <ProductGallery product={product} />
      <PhotoPlayback />
    </>
  );
  const card = screen.getByAltText("Card");
  const first = card.getAttribute("src");
  fireEvent.click(screen.getByText("Pause product photos"));
  act(() => vi.advanceTimersByTime(3000));
  expect(card.getAttribute("src")).toBe(first);
  expect(screen.getAllByRole("tab")[0].getAttribute("aria-selected")).toBe(
    "true"
  );
  fireEvent.click(screen.getByText("Resume product photos"));
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByAltText("Card").getAttribute("src")).not.toBe(first);
  expect(screen.getAllByRole("tab")[1].getAttribute("aria-selected")).toBe(
    "true"
  );
});

it("reserves card padding for the isolated pack shot", () => {
  vi.useFakeTimers();
  render(
    <ProductPhoto
      images={product.images}
      src="/a.png"
      width={100}
      height={100}
      sizes="100px"
      alt="Pack"
      insetCover
    />
  );
  const image = screen.getByAltText("Pack");
  expect(image.classList.contains("p-4")).toBe(true);
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByAltText("Pack").classList.contains("p-4")).toBe(false);
});

it("keeps the last photo as a decorative layer until the next one loads", () => {
  vi.useFakeTimers();
  const { container } = render(
    <ProductPhoto
      images={product.images}
      src="/a.png"
      fill
      sizes="50vw"
      alt="Bottle"
    />
  );
  act(() => vi.advanceTimersByTime(3000));
  expect(
    container.querySelector('img[aria-hidden="true"]')?.getAttribute("src")
  ).toContain("a.png");
  expect(screen.getByAltText("Bottle").getAttribute("src")).not.toContain(
    "a.png"
  );
});
it("staggers cards and shuffles without repeating before the cycle ends", () => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0.99).mockReturnValueOnce(0);
  render(
    <>
      {["One", "Two"].map((alt) => (
        <ProductPhoto
          key={alt}
          images={product.images}
          src="/a.png"
          fill
          sizes="50vw"
          alt={alt}
        />
      ))}
    </>
  );
  const photo = (name: string) => screen.getByAltText(name).getAttribute("src");
  act(() => vi.advanceTimersByTime(1600));
  expect(photo("One")).toContain("c.png");
  expect(photo("Two")).toContain("a.png");
  act(() => vi.advanceTimersByTime(3000));
  expect(photo("One")).toContain("b.png");
});
