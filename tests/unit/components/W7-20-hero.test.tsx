// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { Hero } from "@/app/(human)/human/_components/hero";
import { HeroCarousel } from "@/app/(pet)/pet/_components/hero-carousel";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
it("prioritizes only the initial responsive Human banner", () => {
  render(<Hero />);
  const photo = () => screen.getByRole("img");
  expect(photo().getAttribute("fetchpriority")).toBe("high");
  expect(photo().getAttribute("loading")).toBe("eager");
  fireEvent.click(screen.getByLabelText(/^Go to slide 2:/));
  expect(photo().getAttribute("fetchpriority")).toBe("auto");
  expect(document.querySelector('link[rel="preload"][as="image"]')).toBeNull();
});

for (const Component of [Hero, HeroCarousel]) {
  it(`${Component.name} advances automatically, pauses and supports touch`, () => {
    vi.useFakeTimers();
    const { container } = render(<Component />);
    if (Component === Hero)
      expect(
        container.querySelector("[data-banner-subject]")?.getAttribute("src")
      ).toContain("biohack-water.webp");
    const slide = () =>
      container
        .querySelector('[aria-roledescription="slide"]')
        ?.getAttribute("aria-label");
    act(() => vi.advanceTimersByTime(3000));
    expect(slide()).toMatch(/^2 of/);
    if (Component === Hero) {
      const desktop = container.querySelector("[data-banner-subject]");
      expect(desktop?.getAttribute("src")).toContain(
        "full-charge-kitchen.webp"
      );
      expect(screen.getAllByRole("link")).toHaveLength(2);
      expect(screen.getAllByRole("heading")).toHaveLength(1);
      expect(screen.getByRole("heading").textContent).toBe("Four in one.");
      expect(
        container.querySelector('source[srcset*="full-charge-portrait.webp"]')
      ).toBeTruthy();
    }
    fireEvent.click(screen.getByLabelText("Pause slideshow"));
    act(() => vi.advanceTimersByTime(3000));
    expect(slide()).toMatch(/^2 of/);
    const hero = container.querySelector("section")!;
    fireEvent.touchStart(hero, { touches: [{ clientX: 200, clientY: 30 }] });
    fireEvent.touchEnd(hero, {
      changedTouches: [{ clientX: 50, clientY: 35 }],
    });
    expect(slide()).toMatch(/^3 of/);
    if (Component === Hero) {
      expect(
        container.querySelector("[data-banner-subject]")?.getAttribute("src")
      ).toContain("day-shift-spa");
      fireEvent.click(screen.getByLabelText(/^Go to slide 4:/));
      expect(
        container.querySelector("[data-banner-subject]")?.getAttribute("src")
      ).toContain("quiz-olive.webp");
      expect(
        container.querySelector('source[srcset*="quiz-portrait.webp"]')
      ).toBeTruthy();
    }
  });
}
