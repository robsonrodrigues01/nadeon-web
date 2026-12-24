// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { PetQuizClient } from "@/app/(pet-quiz)/pet/quiz/_components/pet-quiz-client";
import { HumanQuizClient } from "@/app/(human-quiz)/human/quiz/_components/human-quiz-client";
import { getAllProducts } from "@/data/products";
import { toQuizProducts } from "@/lib/quiz/human";
import { toPetProducts } from "@/lib/quiz/pet";

// A newsletter sai desligada (lib/launch.ts); estes testes cobrem o código com ela ligada.
vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));

// Mock next/navigation
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  notFound: vi.fn(),
}));

// Mock newsletter action
const subscribeMock = vi.fn().mockResolvedValue({ success: true });
vi.mock("@/components/brand/newsletter/actions", () => ({
  subscribeNewsletter: (...args: unknown[]) => subscribeMock(...args),
  subscribe: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock client cart provider
const addLinesMock = vi.fn().mockResolvedValue({});
vi.mock("@/lib/providers/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/providers/client")>()),
  cartProvider: {
    addLines: (...args: unknown[]) => addLinesMock(...args),
  },
}));

const products = toQuizProducts(getAllProducts());
const petProducts = toPetProducts(getAllProducts());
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

describe("5.6 Semantic Elements: Quiz", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("Início Human `/human/quiz`", () => {
    it("renders Start the quiz button and exit link", () => {
      render(<HumanQuizClient products={products} />);

      expect(
        screen.getByRole("button", { name: /start the quiz/i })
      ).toBeDefined();
      expect(screen.getByRole("link", { name: /exit quiz/i })).toBeDefined();
    });
  });

  describe("Início Pet `/pet/quiz`", () => {
    it("renders Start the quiz button and exit link", () => {
      render(<PetQuizClient products={petProducts} />);

      expect(
        screen.getByRole("button", { name: /start the quiz/i })
      ).toBeDefined();
      expect(
        screen.getByRole("link", { name: /exit quiz/i }).getAttribute("href")
      ).toBe("/pet");
    });
  });

  describe("Pergunta Human", () => {
    it("renders radios in a titled group, Back, Continue and a progress bar", () => {
      render(<HumanQuizClient products={products} />);
      fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));

      expect(screen.getByRole("progressbar")).toBeDefined();
      expect(
        screen.getByRole("group", { name: "What is your main goal?" })
      ).toBeDefined();
      expect(screen.getAllByRole("radio")).toHaveLength(3);
      expect(screen.getByRole("button", { name: "Back" })).toBeDefined();
      expect(screen.getByRole("button", { name: "Continue" })).toBeDefined();
    });
  });

  describe("Pergunta Pet", () => {
    it("renders radios in a titled group, Back, Continue and a progress bar", () => {
      render(<PetQuizClient products={petProducts} />);
      fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));

      expect(screen.getByRole("progressbar")).toBeDefined();
      expect(
        screen.getByRole("group", { name: "Who is it for?" })
      ).toBeDefined();
      expect(screen.getAllByRole("radio")).toHaveLength(3);
      expect(screen.getByRole("button", { name: "Back" })).toBeDefined();
      expect(screen.getByRole("button", { name: "Continue" })).toBeDefined();
    });
  });

  describe("Resultado Human", () => {
    it("renders the routine CTA, alternatives, retake action, and email signup", () => {
      render(<HumanQuizClient products={products} />);
      answerAll();

      expect(
        screen.getByRole("button", { name: "Add routine to cart" })
      ).toBeDefined();
      expect(
        screen.getAllByRole("button", { name: /^Add to cart: / }).length
      ).toBeGreaterThan(0);
      expect(
        screen.getByRole("button", { name: "Retake the quiz" })
      ).toBeDefined();
      expect(
        screen.getByLabelText("Email address", { selector: "input" })
      ).toBeDefined();
      expect(
        screen.getByRole("button", { name: /get 10% off/i })
      ).toBeDefined();
    });
  });

  describe("Resultado Pet", () => {
    it("renders the routine CTA, retake action, and email signup", () => {
      render(<PetQuizClient products={petProducts} />);
      fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));
      for (const name of [/^My cat/, /^Joints/, /^Two/]) pick(name);

      expect(
        screen.getByRole("button", { name: "Add routine to cart" })
      ).toBeDefined();
      expect(
        screen.getByRole("button", { name: "Retake the quiz" })
      ).toBeDefined();
      expect(
        screen.getByLabelText("Email address", { selector: "input" })
      ).toBeDefined();
      expect(
        screen.getByRole("button", { name: /get 10% off/i })
      ).toBeDefined();
    });
  });
});
