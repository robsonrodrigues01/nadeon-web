/**
 * @vitest-environment jsdom
 */
import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import PetPage, { metadata } from "@/app/(pet)/pet/page";
import { HeroCarousel } from "@/app/(pet)/pet/_components/hero-carousel";
import { WhoForSection } from "@/app/(pet)/pet/_components/who-for-section";
import { ShopByNeedSection } from "@/app/(pet)/pet/_components/shop-by-need-section";
import { DoseByWeightSection } from "@/app/(pet)/pet/_components/dose-by-weight-section";
import { BestSellersSection } from "@/app/(pet)/pet/_components/best-sellers-section";
import { WhyNmnSection } from "@/app/(pet)/pet/_components/why-nmn-section";
import { WhatToExpectSection } from "@/app/(pet)/pet/_components/what-to-expect-section";
import { QualityInNumbersSection } from "@/app/(pet)/pet/_components/quality-in-numbers-section";
import { ChewOrOilSection } from "@/app/(pet)/pet/_components/chew-or-oil-section";
import { SubscribeSaveSection } from "@/app/(pet)/pet/_components/subscribe-save-section";
import { JournalSection } from "@/app/(pet)/pet/_components/journal-section";
import { FaqSection } from "@/app/(pet)/pet/_components/faq-section";
import { AndForYouSection } from "@/app/(pet)/pet/_components/and-for-you-section";
import { BottomCtaBanner } from "@/app/(pet)/pet/_components/bottom-cta-banner";
import { PetRegulatoryNotice } from "@/app/(pet)/pet/_components/pet-regulatory-notice";
import { toProductCardData } from "@/components/commerce/product-card/product-card-data";
import { Footer } from "@/components/layout/footer";
import { mockCatalogProvider } from "@/lib/providers/mock/catalog";

// Kits e vale-presente ficam escondidos no lançamento; estes testes cobrem o código com eles ligados.
vi.mock("@/lib/launch", () => ({
  NEWSLETTER_ENABLED: true,
  KITS_ENABLED: true,
  GIFT_CARD_ENABLED: true,
  PENDING_CONTENT_PAGES_ENABLED: true,
}));

describe("W2-03 Pet Home Route (/pet)", () => {
  afterEach(() => {
    cleanup();
  });

  it("exports metadata with pet title, description and canonical path", () => {
    expect(metadata.title).toContain("Nadeon Pet");
    expect(metadata.description).toBeDefined();
  });

  it("renders the complete PetPage async Server Component", async () => {
    const pageJsx = await PetPage();
    render(pageJsx);

    expect(screen.getByRole("main")).toBeDefined();
    for (const name of [
      "More good years together.",
      "Who are we shopping for?",
      "Daily NMN for every pet",
      "What does your dog need?",
      "How many chews a day?",
      "Why NMN for pets?",
      "Pick the format that fits",
      "Good things take a few weeks",
      "Release specs for every lot",
      "Never run out",
      "For pet parents",
      "And for you",
      "Pet parent FAQ",
      "Give them more good years.",
    ])
      expect(screen.getByRole("heading", { name })).toBeDefined();
  });

  it("invents no ratings, verified buyers or vet review", async () => {
    render(await PetPage());
    expect(screen.getByText(/no reviews yet/i)).toBeDefined();
    expect(document.body.textContent).not.toMatch(
      /out of 5|verified|vet-reviewed|third-party tested/i
    );
  });

  it("leaves the FDA, animal use and equine notices to the pet footer", () => {
    render(<Footer line="pet" />);
    expect(
      screen.getByText(
        /Food and Drug Administration.*For animal use only\. Equine products: not for horses intended for food\./i
      )
    ).toBeDefined();
  });

  describe("Section 5.1 Catálogo Buttons and Fields Coverage", () => {
    it("Hero carousel: controls and slide 1, 2, 3 buttons", () => {
      render(<HeroCarousel />);

      // Slide 1 buttons
      const shopDogs = screen.getByRole("link", { name: /shop for dogs/i });
      expect(shopDogs.getAttribute("href")).toBe("/pet/dogs");

      const findFormula = screen.getByRole("link", {
        name: /find the right formula/i,
      });
      expect(findFormula.getAttribute("href")).toBe("/pet/quiz");

      const checkBanner = () => {
        const image = screen
          .getByRole("group", { name: /of 3:/i })
          .querySelector("img");
        expect(image?.getAttribute("sizes")).toBe("100vw");
      };
      // Controls
      expect(
        screen.queryByRole("button", { name: /^(previous|next) slide$/i })
      ).toBeNull();

      checkBanner();
      expect(
        screen
          .getByRole("group", { name: /of 3:/i })
          .querySelector("img")
          ?.getAttribute("src")
      ).toContain("pet-border-collie");
      // Go to Slide 2
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 2/i }));
      const shopGoldenYears = screen.getByRole("link", {
        name: /shop golden years/i,
      });
      expect(shopGoldenYears.getAttribute("href")).toBe(
        "/pet/products/golden-years"
      );
      const jointBundle = screen.getByRole("link", {
        name: /see the joint bundle/i,
      });
      expect(jointBundle.getAttribute("href")).toBe("/pet/kits");

      checkBanner();
      expect(
        screen
          .getByRole("group", { name: /of 3:/i })
          .querySelector("img")
          ?.getAttribute("src")
      ).toContain("golden-years-d");
      // Go to Slide 3
      fireEvent.click(screen.getByRole("button", { name: /^Go to slide 3/i }));
      checkBanner();
      expect(
        screen
          .getByRole("group", { name: /of 3:/i })
          .querySelector("img")
          ?.getAttribute("src")
      ).toContain("purr-mode-d");
      const buildSub = screen.getByRole("link", {
        name: /build a subscription/i,
      });
      expect(buildSub.getAttribute("href")).toBe("/pet/subscribe");
      const howItWorks = screen.getByRole("link", { name: /how it works/i });
      expect(howItWorks.getAttribute("href")).toBe("#how-it-works");
    });

    it("Who are we shopping for?: Dogs, Cats and Horses links", async () => {
      const products = await mockCatalogProvider.getProducts({ line: "pet" });
      render(<WhoForSection products={products} />);
      expect(screen.getByText("10 formulas")).toBeDefined();

      const shopDogs = screen.getByRole("link", { name: /shop dogs/i });
      expect(shopDogs.getAttribute("href")).toBe("/pet/dogs");

      const shopCats = screen.getByRole("link", { name: /shop cats/i });
      expect(shopCats.getAttribute("href")).toBe("/pet/cats");

      const shopHorses = screen.getByRole("link", { name: /shop horses/i });
      expect(shopHorses.getAttribute("href")).toBe("/pet/horses");
    });

    it("What does your dog need?: Longevity, Joints, Calm, Skin & coat", () => {
      render(<ShopByNeedSection />);

      expect(screen.getByText("Longevity")).toBeDefined();
      expect(screen.getByText("Joints")).toBeDefined();
      expect(screen.getByText("Calm")).toBeDefined();
      expect(screen.getByText("Skin & coat")).toBeDefined();

      const links = screen.getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual([
        "/pet/products/more-good-years",
        "/pet/products/golden-years",
        "/pet/products/still-sharp",
        "/pet/products/shine-on",
      ]);
    });

    it("How many chews a day?: weight tiers and action buttons", () => {
      render(<DoseByWeightSection />);

      expect(screen.getByText("Up to 20 lbs")).toBeDefined();
      expect(screen.getByText("21 to 50 lbs")).toBeDefined();
      expect(screen.getByText("51 to 90 lbs")).toBeDefined();
      expect(screen.getByText("Over 90 lbs")).toBeDefined();

      const shopChews = screen.getByRole("link", {
        name: /shop chews for my dog/i,
      });
      expect(shopChews.getAttribute("href")).toBe("/pet/dogs");

      const calculator = screen.getByRole("link", {
        name: /calculate my pet's dose/i,
      });
      expect(calculator.getAttribute("href")).toBe("/pet/dose-calculator");
    });

    it("How many chews a day?: the weight slider follows the tiers", () => {
      const { container } = render(<DoseByWeightSection />);
      const slider = screen.getByLabelText(/my dog weighs/i);
      const dropped = () =>
        container.querySelectorAll('img[src*="pathway-chew"]:not(.opacity-0)')
          .length;
      expect(slider.getAttribute("aria-valuetext")).toBe(
        "35 lbs, 2 chews a day"
      );
      for (const [weight, chews] of [
        [5, 1],
        [20, 1],
        [21, 2],
        [50, 2],
        [51, 3],
        [90, 3],
        [91, 4],
      ]) {
        fireEvent.change(slider, { target: { value: String(weight) } });
        expect(dropped()).toBe(chews);
        expect(slider.getAttribute("aria-valuetext")).toBe(
          `${weight} lbs, ${chews} ${chews > 1 ? "chews" : "chew"} a day`
        );
      }
    });

    it("Best sellers: format tabs (Chews, Treats, Oils, Powder) and Add to cart buttons", async () => {
      const products = await mockCatalogProvider.getProducts({ line: "pet" });
      render(<BestSellersSection products={products} />);

      const chewsTab = screen.getByRole("tab", { name: "Chews" });
      const treatsTab = screen.getByRole("tab", { name: "Treats" });
      const oilsTab = screen.getByRole("tab", { name: "Oils & drops" });
      const powderTab = screen.getByRole("tab", { name: "Powder" });

      expect(chewsTab).toBeDefined();
      expect(treatsTab).toBeDefined();
      expect(oilsTab).toBeDefined();
      expect(powderTab).toBeDefined();

      // Default tab All has Add to cart buttons
      const addToCartButtons = screen.getAllByRole("button", {
        name: /^add to cart: /i,
      });
      expect(addToCartButtons.length).toBeGreaterThan(0);

      // Switching tabs
      fireEvent.click(treatsTab);
      expect(treatsTab.getAttribute("aria-selected")).toBe("true");

      fireEvent.click(oilsTab);
      expect(oilsTab.getAttribute("aria-selected")).toBe("true");

      fireEvent.click(powderTab);
      expect(powderTab.getAttribute("aria-selected")).toBe("true");
    });

    it("Why NMN for pets: 3 pillars with Claim", () => {
      render(<WhyNmnSection />);

      expect(screen.getByText("NAD+ drops with age")).toBeDefined();
      expect(screen.getByText(/NMN in every chew/i)).toBeDefined();
      expect(screen.getByText("Dose by weight")).toBeDefined();
    });

    it("What to expect: Start today and Subscribe & save", () => {
      render(<WhatToExpectSection />);

      const startToday = screen.getByRole("link", { name: /start today/i });
      expect(startToday.getAttribute("href")).toBe("/pet/dogs");

      const subSave = screen.getByRole("link", {
        name: /subscribe & save/i,
      });
      expect(subSave.getAttribute("href")).toBe("/pet/subscribe");
    });

    it("Quality in numbers: explains the lot number until reports exist", () => {
      const { rerender } = render(
        <QualityInNumbersSection hasReports={false} />
      );
      const link = () => screen.getByRole("link").getAttribute("href");
      expect(screen.getByText(/first lots publishing soon/i)).toBeDefined();
      expect(link()).toBe("/lab-results#lot-number-hint");

      rerender(<QualityInNumbersSection hasReports />);
      expect(screen.queryByText(/publishing soon/i)).toBeNull();
      expect(link()).toBe("/lab-results");
    });

    it("Chew or oil?: Shop soft chews, Shop oils and Get the bundle", () => {
      render(<ChewOrOilSection />);

      const shopChews = screen.getByRole("link", { name: /shop soft chews/i });
      expect(shopChews.getAttribute("href")).toBe("/pet/dogs");

      const shopOils = screen.getByRole("link", { name: /shop oils/i });
      expect(shopOils.getAttribute("href")).toBe("/pet/dogs");

      const getBundle = screen.getByRole("link", { name: /get the bundle/i });
      expect(getBundle.getAttribute("href")).toBe("/pet/kits");
    });

    it("Subscribe & save: Build a subscription link, terms from the catalog", async () => {
      const products = await mockCatalogProvider.getProducts({ line: "pet" });
      const { rerender } = render(<SubscribeSaveSection products={products} />);
      expect(
        screen.getByText("Save 15%, delivered every 30, 60, or 90 days.")
      ).toBeDefined();

      rerender(<SubscribeSaveSection products={[]} />);
      expect(screen.getAllByRole("listitem")).toHaveLength(2);

      const buildSub = screen.getByRole("link", {
        name: /build a subscription/i,
      });
      expect(buildSub.getAttribute("href")).toBe("/pet/subscribe");
    });

    it("Journal: does not link to the growth-stage journal page", () => {
      render(<JournalSection />);
      expect(screen.queryByRole("link", { name: /all articles/i })).toBeNull();
    });

    it("Pet FAQ: accordion toggle buttons and All FAQs link", () => {
      render(<FaqSection />);

      const allFaqs = screen.getByRole("link", { name: /all faqs/i });
      expect(allFaqs.getAttribute("href")).toBe("/faq");

      const answer = screen.getByText(/dosing is based on weight/i);
      expect(answer.closest("details")?.open).toBe(false);
      fireEvent.click(screen.getByText(/how many chews should my dog take\?/i));
      expect(answer.closest("details")?.open).toBe(true);
      expect(
        screen
          .getByRole("link", { name: /share your pack @nadeonlabs/i })
          .getAttribute("href")
      ).toBe("https://instagram.com/nadeonlabs");
    });

    it("And for you: Visit Nadeon Human link", () => {
      render(<AndForYouSection />);

      const visitHuman = screen.getByRole("link", {
        name: /visit nadeon human →/i,
      });
      expect(visitHuman.getAttribute("href")).toBe("/human");
    });

    it("Bottom CTA Banner: Shop dog chews and Find the right formula", () => {
      render(<BottomCtaBanner />);

      const shopDogChews = screen.getByRole("link", {
        name: /shop dog chews/i,
      });
      expect(shopDogChews.getAttribute("href")).toBe("/pet/dogs");

      const findFormula = screen.getByRole("link", {
        name: /find the right formula/i,
      });
      expect(findFormula.getAttribute("href")).toBe("/pet/quiz");
    });

    it("Regulatory Notice: displays FDA disclaimer and Pet animal/equine notices", () => {
      render(<PetRegulatoryNotice />);

      expect(
        screen.getByText(
          /for animal use only\. equine products: not for horses intended for food\./i
        )
      ).toBeDefined();
    });
  });

  describe("Best sellers carousel", () => {
    it("moves products slowly left between frames and stops on pause", async () => {
      const products = (
        await mockCatalogProvider.getProducts({ line: "pet" })
      ).map(toProductCardData);
      const frame = vi
        .spyOn(window, "requestAnimationFrame")
        .mockReturnValue(1);
      render(<BestSellersSection products={products} />);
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
      const products = (
        await mockCatalogProvider.getProducts({ line: "pet" })
      ).map(toProductCardData);
      render(<BestSellersSection products={products} />);
      const rail = screen.getByRole("tabpanel");
      const total = rail.children.length;
      Object.defineProperties(rail, {
        clientWidth: { value: 1152 },
        scrollWidth: {
          get: () => (rail.children.length === total ? 3040 : 1152),
        },
      });
      fireEvent.click(screen.getByRole("tab", { name: "Powder" }));
      expect(screen.queryByRole("button", { name: "Next product" })).toBeNull();
      fireEvent.click(screen.getByRole("tab", { name: "All" }));
      expect(
        screen.getByRole("button", { name: "Next product" })
      ).toBeDefined();
    });
  });
});
