/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  within,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import { LabResultsSection } from "@/app/(human)/human/_components/lab-results-section";
import HumanPage, { generateMetadata } from "@/app/(human)/human/page";
import { useCartStore, cartProvider } from "@/lib/providers/client";
import { catalogProvider } from "@/lib/providers";
import { MarketProvider } from "@/lib/market";

// Kits e vale-presente ficam escondidos no lançamento; estes testes cobrem o código com eles ligados.
vi.mock("@/lib/launch", () => ({
  NEWSLETTER_ENABLED: true,
  KITS_ENABLED: true,
  GIFT_CARD_ENABLED: true,
  PENDING_CONTENT_PAGES_ENABLED: true,
}));

describe("W2-02 Route: /human (Home Human)", () => {
  beforeEach(() => {
    useCartStore.getState().resetCart();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens one label topic at a time and shows the matching BioHack detail", async () => {
    render(await HumanPage());
    const guide = within(
      screen.getByRole("region", { name: /how to read the label/i })
    );
    const topics = guide.getAllByRole("button");
    expect(topics).toHaveLength(5);
    expect(topics[0].getAttribute("aria-expanded")).toBe("true");
    expect(guide.getByText(/500 mg of NMN per two capsules/i)).toBeDefined();
    for (const [i, detail] of [
      "dose",
      "testing",
      "lot",
      "facility",
      "blend",
    ].entries()) {
      if (i) fireEvent.click(topics[i]);
      expect(guide.getAllByRole("button", { expanded: true })).toEqual([
        topics[i],
      ]);
      expect(guide.getByRole("img").getAttribute("alt")).toMatch(
        new RegExp(detail, "i")
      );
      expect(
        document.getElementById(topics[i].getAttribute("aria-controls")!)
          ?.hidden
      ).toBe(false);
    }
    fireEvent.click(topics[4]);
    expect(guide.queryByRole("button", { expanded: true })).toBeNull();
    expect(
      guide.getByRole("link", { name: /lab results/i }).getAttribute("href")
    ).toBe("/lab-results");
    expect(
      guide.getByRole("link", { name: /shop biohack/i }).getAttribute("href")
    ).toBe("/human/products/biohack");
  });

  describe("Metadata & SEO", () => {
    it("generates valid SEO metadata with title and description", async () => {
      const metadata = await generateMetadata();
      expect(metadata.title).toContain("Nadeon Human");
      expect(metadata.description).toContain("Clean NMN and NAD+ formulas");
    });
  });

  describe("Catalog Section 5.1 Elements & Semantics", () => {
    it("renders hero carousel and transitions across slides with semantic controls", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      expect(
        screen.queryByRole("button", { name: /^(previous|next) slide$/i })
      ).toBeNull();

      // Slide 1: BioHack
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /feed your cells first/i,
        })
      ).toBeDefined();
      expect(
        screen
          .getAllByRole("link", { name: /shop biohack/i })[0]
          .getAttribute("href")
      ).toBe("/human/products/biohack");
      expect(
        screen
          .getAllByRole("link", { name: /find my formula/i })[0]
          .getAttribute("href")
      ).toBe("/human/quiz");

      // Slide 2: Full Charge
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 2/i }));
      expect(
        screen.getByRole("heading", { name: /four in one/i })
      ).toBeDefined();
      expect(
        screen
          .getByRole("link", { name: /shop full charge/i })
          .getAttribute("href")
      ).toBe("/human/products/full-charge");
      expect(
        screen.getByRole("link", { name: /see ingredients/i })
      ).toBeDefined();

      // Slide 3: Day Shift
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 3/i }));
      expect(
        screen.getByRole("heading", { name: /skin care for your morning/i })
      ).toBeDefined();
      expect(
        screen.getByRole("link", { name: /shop day shift/i })
      ).toBeDefined();
      expect(
        screen.getByRole("link", { name: /pair with night shift/i })
      ).toBeDefined();

      // Slide 4: Quiz
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 4/i }));
      expect(
        screen.getByRole("heading", { name: /find your formula/i })
      ).toBeDefined();
      expect(
        screen
          .getAllByRole("link", { name: /take the 60-second quiz/i })[0]
          .getAttribute("href")
      ).toBe("/human/quiz");
      expect(
        screen
          .getAllByRole("link", { name: /shop all formulas/i })[0]
          .getAttribute("href")
      ).toBe("/human/shop");

      // Wraps back to slide 1
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 1/i }));
      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /feed your cells first/i,
        })
      ).toBeDefined();
    }, 15000);

    it("moves products slowly left between frames and stops on pause", async () => {
      const frame = vi
        .spyOn(window, "requestAnimationFrame")
        .mockReturnValue(1);
      render(await HumanPage());
      const rail = screen.getByRole("tabpanel");
      Object.defineProperties(rail, {
        clientWidth: { value: 1000 },
        scrollWidth: { value: 3040 },
      });
      vi.spyOn(rail, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, 10, 1000, 500)
      );
      const tick = (time: number) => frame.mock.calls.at(-1)![0](time);
      tick(100);
      tick(150);
      expect(rail.scrollLeft).toBeGreaterThan(0);
      expect(rail.scrollLeft).toBeLessThan(3);
      const cancel = vi.spyOn(window, "cancelAnimationFrame");
      fireEvent.click(
        screen.getByRole("button", { name: "Pause product carousel" })
      );
      expect(cancel).toHaveBeenCalledWith(1);
    });

    it("hides navigation as soon as a filtered format fits the rail", async () => {
      render(await HumanPage());
      const rail = screen.getByRole("tabpanel");
      const total = rail.children.length;
      Object.defineProperties(rail, {
        clientWidth: { value: 1152 },
        scrollWidth: {
          get: () => (rail.children.length === total ? 3040 : 1152),
        },
      });
      fireEvent.click(screen.getByRole("tab", { name: "Powders" }));
      expect(screen.queryByRole("button", { name: "Next product" })).toBeNull();
      fireEvent.click(screen.getByRole("tab", { name: "All" }));
      expect(
        screen.getByRole("button", { name: "Next product" })
      ).toBeDefined();
    });

    it("keeps the full catalog in one rail and resets position when filtering", async () => {
      const products = await catalogProvider.getProducts({ line: "human" });
      render(await HumanPage());
      const rail = screen.getByRole("tabpanel");
      expect(rail.children.length).toBe(products.length);
      Object.defineProperties(rail, {
        clientWidth: { value: 1000 },
        scrollWidth: { value: 3040 },
      });
      Object.defineProperty(rail.children[1], "offsetLeft", { value: 255 });
      rail.scrollTo = vi.fn();
      rail.scrollLeft = 100;
      fireEvent.click(screen.getByRole("button", { name: "Next product" }));
      expect(rail.scrollTo).toHaveBeenCalledWith({
        left: 255,
        behavior: "smooth",
      });
      rail.scrollLeft = 255;
      fireEvent.click(screen.getByRole("tab", { name: "Powders" }));
      expect(screen.getByRole("tabpanel").scrollLeft).toBe(0);
      expect(screen.getByRole("tabpanel").children.length).toBe(
        products.filter((p) => p.format === "Powders").length
      );
    });

    it("renders daily routine format tabs and product cards with add-to-cart", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      const tabAll = screen.getByRole("tab", { name: /^all$/i });
      const tabCapsules = screen.getByRole("tab", { name: /^capsules$/i });
      const tabPowders = screen.getByRole("tab", { name: /^powders$/i });
      const tabTinctures = screen.getByRole("tab", { name: /^topicals$/i });

      expect(tabAll).toBeDefined();
      expect(tabCapsules).toBeDefined();
      expect(tabPowders).toBeDefined();
      expect(tabTinctures).toBeDefined();

      expect(tabAll.getAttribute("aria-selected")).toBe("true");

      fireEvent.click(tabCapsules);
      expect(tabCapsules.getAttribute("aria-selected")).toBe("true");
      expect(tabAll.getAttribute("aria-selected")).toBe("false");

      const addToCartButtons = screen.getAllByRole("button", {
        name: /^add to cart: /i,
      });
      expect(addToCartButtons.length).toBeGreaterThan(0);
    }, 15000);

    it("renders age bands, ingredients, label comparison and routine blocks", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      expect(
        screen
          .getAllByRole("link", { name: /find my formula/i })
          .at(-1)!
          .getAttribute("href")
      ).toBe("/human/quiz");
      expect(
        screen
          .getByRole("link", { name: /compare all formulas/i })
          .getAttribute("href")
      ).toBe("/human/compare");

      expect(
        screen.getByRole("heading", { name: "Shop by age" })
      ).toBeDefined();
      expect(screen.getByText("25–34")).toBeDefined();
      expect(screen.getByText("35–49")).toBeDefined();
      expect(screen.getByText("50+")).toBeDefined();
      const ingredients = screen.getByRole("table", { name: /what goes in/i });
      expect(
        Array.from(ingredients.querySelectorAll("tbody tr"), (row) => [
          row.querySelector("a")?.getAttribute("href"),
          row.lastElementChild?.textContent,
        ])
      ).toEqual([
        ["/human/products/biohack", "500 mg"],
        ["/human/products/full-charge", "500 mg"],
        ["/human/products/glow", "250 mg"],
        ["/human/products/renew", "500 mg"],
        ["/human/products/prime", "250 mg"],
        ["/human/products/full-charge", "100 mg"],
        ["/human/products/renew", "250 mg"],
        ["/human/products/powerhouse", "100 mg"],
        ["/human/products/glow", "5 g"],
        ["/human/products/daylight", "2,000 IU + 100 mcg"],
      ]);
      const routine = within(
        screen.getByRole("region", { name: /consistency is the formula/i })
      );
      expect(
        routine
          .getAllByRole("listitem")
          .map((item) => item.querySelector("h3")?.textContent)
      ).toEqual([
        "Build the habit",
        "Stay consistent",
        "Check in",
        "Make it yours",
      ]);
      expect(
        routine.getByText("Keep the routine going, even on busy days.")
      ).toBeDefined();
      expect(
        routine.getByRole("link", { name: /subscribe/i }).getAttribute("href")
      ).toBe("/human/subscribe");
      expect(routine.getByText(/individual results vary/i)).toBeDefined();
      const science = screen.getByRole("region", {
        name: /from nmn to cell energy/i,
      });
      expect(science.querySelectorAll("li img")).toHaveLength(3);
      expect(
        Array.from(science.querySelectorAll("h3"), (h) => h.textContent)
      ).toEqual(["01 NMN", "02 NAD⁺", "03 Cell energy"]);
      expect(science.querySelector("a")?.getAttribute("href")).toBe("/science");

      expect(
        screen.getAllByRole("link", { name: /read the science/i })[0]
      ).toBeDefined();
      expect(
        screen.getByRole("link", { name: /shop by ingredient/i })
      ).toBeDefined();
      expect(
        screen
          .getAllByRole("link", { name: /shop biohack/i })
          .at(-1)!
          .getAttribute("href")
      ).toBe("/human/products/biohack");
      expect(
        screen
          .getByRole("link", { name: /start your routine/i })
          .getAttribute("href")
      ).toBe("#daily-routine");

      expect(
        screen.getByRole("button", { name: /add the duo/i })
      ).toBeDefined();
      expect(
        screen
          .getByRole("link", { name: /start a subscription/i })
          .getAttribute("href")
      ).toBe("/human/subscribe");
    }, 15000);

    it("renders lab results, customer reviews, journal, and accordion faqs", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      const subscribe = within(
        screen.getByRole("region", { name: /subscribe & save 15%/i })
      );
      expect(subscribe.getAllByRole("listitem")).toHaveLength(3);
      expect(subscribe.getByText(/get deliveries every/i)).toBeDefined();
      expect(
        screen.getByRole("heading", { name: /60-day guarantee/i })
      ).toBeDefined();
      expect(screen.getByText(/first lots publishing soon/i)).toBeDefined();

      expect(
        screen.getByRole("link", { name: /about us/i }).getAttribute("href")
      ).toBe("/about");
      expect(
        screen.queryByRole("link", { name: /read all reviews/i })
      ).toBeNull();
      expect(screen.getByText(/no reviews yet/i)).toBeDefined();
      expect(screen.queryByRole("link", { name: /all articles/i })).toBeNull();

      expect(
        screen.getByRole("link", { name: /all faqs/i }).getAttribute("href")
      ).toBe("/faq");
      const faqBtn = screen.getByRole("button", {
        name: /what is nmn and how is it different from nad\+?/i,
      });
      expect(faqBtn.getAttribute("aria-expanded")).toBe("false");
      fireEvent.click(faqBtn);
      expect(faqBtn.getAttribute("aria-expanded")).toBe("true");

      expect(
        screen
          .getByRole("link", { name: /visit nadeon pet →/i })
          .getAttribute("href")
      ).toBe("/pet");
    }, 15000);

    it("triggers cart additions correctly for kit bundle buttons", async () => {
      const addLinesSpy = vi.spyOn(cartProvider, "addLines");
      const PageComponent = await HumanPage();
      render(PageComponent);

      const addDuoBtn = screen.getByRole("button", { name: /add the duo/i });
      fireEvent.click(addDuoBtn);

      await waitFor(() => {
        expect(addLinesSpy).toHaveBeenCalledWith([
          { variantId: "var_biohack_1", quantity: 1 },
          { variantId: "var_renew_1", quantity: 1 },
        ]);
      });
    }, 15000);

    it("links to the lab lookup once reports are available", () => {
      render(<LabResultsSection hasReports />);
      expect(
        screen.getByRole("link", { name: "Find my lot" }).getAttribute("href")
      ).toBe("/lab-results");
      expect(screen.queryByText(/first lots publishing soon/i)).toBeNull();
    });

    it("keeps lot number search disabled until real lots exist", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      expect(
        screen.queryByRole("textbox", { name: /enter lot number/i })
      ).toBeNull();
      expect(screen.queryByRole("button", { name: /^search$/i })).toBeNull();
      expect(screen.getByText(/first lots publishing soon/i)).toBeDefined();
    }, 15000);

    it("moves between format tabs with arrow, Home and End keys", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      const tabAll = screen.getByRole("tab", { name: /^all$/i });
      const tablist = screen.getByRole("tablist");

      fireEvent.keyDown(tablist, { key: "ArrowRight" });
      const tabCapsules = screen.getByRole("tab", { name: /^capsules$/i });
      expect(tabCapsules.getAttribute("aria-selected")).toBe("true");
      expect(document.activeElement).toBe(tabCapsules);

      fireEvent.keyDown(tablist, { key: "End" });
      expect(
        screen
          .getByRole("tab", { name: /^topicals$/i })
          .getAttribute("aria-selected")
      ).toBe("true");

      fireEvent.keyDown(tablist, { key: "ArrowRight" });
      expect(tabAll.getAttribute("aria-selected")).toBe("true");

      fireEvent.keyDown(tablist, { key: "ArrowLeft" });
      expect(
        screen
          .getByRole("tab", { name: /^topicals$/i })
          .getAttribute("aria-selected")
      ).toBe("true");
    }, 15000);

    it("points every tab's aria-controls at the rendered tabpanel", async () => {
      const PageComponent = await HumanPage();
      render(PageComponent);

      const panel = screen.getByRole("tabpanel");
      for (const tab of screen.getAllByRole("tab")) {
        expect(tab.getAttribute("aria-controls")).toBe(panel.id);
      }
      expect(panel.getAttribute("aria-labelledby")).toBe("tab-all");
    }, 15000);

    it("formats kit prices in USD even for non-US markets", async () => {
      render(
        <MarketProvider initialMarket="ca">{await HumanPage()}</MarketProvider>
      );

      expect(screen.getAllByText(/\$105\.00/).length).toBeGreaterThan(0);
    }, 15000);

    it("does not render a fallback price when the catalog has no kit", async () => {
      vi.spyOn(catalogProvider, "getKit").mockResolvedValue(null);

      render(await HumanPage());

      expect(screen.queryByText(/\$105|\$124/)).toBeNull();
      expect(
        (
          screen.getByRole("button", {
            name: /add the duo/i,
          }) as HTMLButtonElement
        ).disabled
      ).toBe(true);
    }, 15000);

    it("renders market-aware free shipping label in bottom CTA and handles null threshold", async () => {
      const { unmount } = render(await HumanPage());
      expect(
        screen.getByText(
          /free shipping over \$65 · 60-day guarantee · cancel anytime/i
        )
      ).toBeDefined();

      unmount();

      render(
        <MarketProvider initialMarket="ca">{await HumanPage()}</MarketProvider>
      );
      expect(
        screen.getByText(/^60-day guarantee · cancel anytime$/i)
      ).toBeDefined();
      expect(screen.queryByText(/free shipping over/i)).toBeNull();
    }, 15000);
  });
});
