// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import HumanQuizPage, { metadata } from "@/app/(human-quiz)/human/quiz/page";
import { HumanQuizClient } from "@/app/(human-quiz)/human/quiz/_components/human-quiz-client";
import { QuizHeader } from "@/components/commerce/quiz/quiz-header";
import { QuizFooter } from "@/components/commerce/quiz/quiz-footer";
import { getAllProducts } from "@/data/products";
import { toQuizProducts } from "@/lib/quiz/human";
import { cartProvider } from "@/lib/providers/client";

// A newsletter sai desligada (lib/launch.ts); estes testes cobrem o código com ela ligada.
vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  notFound: vi.fn(),
}));

// Mock newsletter action
vi.mock("@/components/brand/newsletter/actions", () => ({
  subscribeNewsletter: vi.fn().mockResolvedValue({ success: true }),
  subscribe: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock client cart provider
vi.mock("@/lib/providers/client", () => ({
  cartProvider: {
    addLines: vi.fn().mockResolvedValue({}),
  },
}));

const products = toQuizProducts(getAllProducts());
const pick = (name: RegExp) => {
  fireEvent.click(screen.getByRole("radio", { name }));
  fireEvent.click(
    screen.getByRole("button", { name: /^(continue|see my routine)/i })
  );
};
const answerAll = () => {
  fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));
  for (const name of [
    /^More energy/,
    /^In the morning/,
    /^Capsules/,
    /^Yes/,
    /^Two/,
  ])
    pick(name);
};

describe("Route /human/quiz Suite (W2-23)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("Metadata & SEO", () => {
    it("defines valid page metadata with title, description, and canonical", () => {
      expect(metadata).toBeDefined();
      expect(metadata.title).toBe("Human NAD+ Routine Quiz | Nadeon Labs");
      expect(metadata.description).toContain("personalized");
      expect(metadata.alternates?.canonical).toContain("/human/quiz");
    });
  });

  describe("Quiz Header & Footer Components", () => {
    it("renders semantic header with navigation link, brand, status, and exit link", () => {
      render(<QuizHeader statusText="Takes about 1 minute · 10% off" />);

      // Banner role
      const header = screen.getByRole("banner");
      expect(header).toBeDefined();

      // Home link with label
      const homeLink = screen.getByRole("link", { name: /nadeon human home/i });
      expect(homeLink).toBeDefined();
      expect(homeLink.getAttribute("href")).toBe("/human");

      // Line pill
      expect(screen.getByText("HUMAN")).toBeDefined();

      // Status text
      expect(screen.getByText(/takes about 1 minute/i)).toBeDefined();

      // Exit link
      const exitLink = screen.getByRole("link", { name: /exit quiz/i });
      expect(exitLink).toBeDefined();
      expect(exitLink.getAttribute("href")).toBe("/human");
    });

    it("renders semantic footer with FDA claim disclaimer, legal links, and advisory", () => {
      render(<QuizFooter />);

      const footer = screen.getByRole("contentinfo");
      expect(footer).toBeDefined();

      // FDA disclaimer statement
      expect(
        screen.getByText(
          /these statements have not been evaluated by the food and drug administration/i
        )
      ).toBeDefined();

      // Legal links
      const privacyLink = screen.getByRole("link", { name: /privacy/i });
      const termsLink = screen.getByRole("link", { name: /terms/i });
      expect(privacyLink.getAttribute("href")).toBe("/legal/privacy");
      expect(termsLink.getAttribute("href")).toBe("/legal/terms");

      // General advice note
      expect(
        screen.getByText(
          /quiz suggestions are general and are not medical advice/i
        )
      ).toBeDefined();
    });
  });

  describe("Quiz flow", () => {
    it("goes from the start to a priced routine and adds it to the cart", async () => {
      render(<HumanQuizClient products={products} />);
      answerAll();

      const result = within(screen.getByTestId("quiz-result-human"));
      const title = result.getByRole("heading", { level: 1 });
      expect(title.textContent).toBe("Your routine: BioHack + Renew");
      expect(document.activeElement).toBe(title);
      const total = products.biohack!.price + products.renew!.price;
      expect(result.getByText(`$${total.toFixed(2)}`)).toBeDefined();

      fireEvent.click(
        result.getByRole("button", { name: "Add routine to cart" })
      );
      await screen.findByText("Added your routine to cart");
      expect(cartProvider.addLines).toHaveBeenCalledWith([
        { variantId: products.biohack!.variantId, quantity: 1 },
        { variantId: products.renew!.variantId, quantity: 1 },
      ]);
    });

    it("says so when the cart fails", async () => {
      vi.mocked(cartProvider.addLines).mockRejectedValueOnce(new Error("down"));
      render(<HumanQuizClient products={products} />);
      answerAll();
      fireEvent.click(
        screen.getByRole("button", { name: "Add routine to cart" })
      );
      expect(await screen.findByText(/failed to add to cart/i)).toBeDefined();
      expect(screen.queryByText(/^Added/)).toBeNull();
    });

    it("moves on after a tap, but only selects with the keyboard", () => {
      render(<HumanQuizClient products={products} />);
      fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));
      const next = screen.getByRole("button", { name: "Continue" });
      expect(next.hasAttribute("disabled")).toBe(true);

      const energy = screen.getByRole("radio", { name: /^More energy/ });
      fireEvent.click(energy);
      expect(next.hasAttribute("disabled")).toBe(false);
      expect(
        screen.getByRole("heading", { level: 1, name: /main goal/i })
      ).toBeDefined();

      fireEvent.click(screen.getByRole("radio", { name: /^Healthy aging/ }), {
        detail: 1,
      });
      expect(
        screen.getByRole("heading", { level: 1, name: /more like you/i })
      ).toBeDefined();
      fireEvent.click(screen.getByRole("button", { name: "Back" }));
      expect(
        screen.getByRole<HTMLInputElement>("radio", { name: /^Healthy aging/ })
          .checked
      ).toBe(true);
    });

    it("changes one answer and returns to the result", () => {
      render(<HumanQuizClient products={products} />);
      answerAll();
      fireEvent.click(
        screen.getByRole("button", { name: /how many products/i })
      );
      pick(/^One/);
      expect(
        screen.getByRole("heading", { level: 1, name: "Your routine: BioHack" })
      ).toBeDefined();
      expect(
        screen.getByRole("button", { name: "Add BioHack to cart" })
      ).toBeDefined();

      fireEvent.click(screen.getByRole("button", { name: "Retake the quiz" }));
      expect(
        screen.getByRole("button", { name: /start the quiz/i })
      ).toBeDefined();
    });
  });

  describe("Server Component Page Integration", () => {
    it("renders the Server Component successfully with JSON-LD breadcrumbs", async () => {
      const pageResult = await HumanQuizPage();
      const { container } = render(pageResult);

      // Breadcrumb JSON-LD script is present
      const jsonLdScript = container.querySelector(
        'script[type="application/ld+json"]#human-quiz-breadcrumbs'
      );
      expect(jsonLdScript).not.toBeNull();
      const jsonContent = JSON.parse(jsonLdScript!.textContent || "{}");
      expect(jsonContent["@type"]).toBe("BreadcrumbList");
      expect(jsonContent.itemListElement).toHaveLength(3);

      // Header and quiz container rendered
      expect(screen.getByRole("banner")).toBeDefined();
      expect(
        screen.getByRole("link", { name: "Exit quiz" }).getAttribute("href")
      ).toBe("/human");
      expect(
        screen.getByRole("button", { name: /start the quiz/i })
      ).toBeDefined();
      expect(screen.getByRole("contentinfo")).toBeDefined();
    });
  });
});
