// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { cartProvider } from "@/lib/providers/client";
import { KITS_ENABLED, GIFT_CARD_ENABLED } from "@/lib/launch";
import HumanKitsPage from "@/app/(human)/human/kits/page";
import HumanKitPage, {
  generateMetadata as humanKitMetadata,
} from "@/app/(human)/human/kits/[slug]/page";
import PetKitsPage from "@/app/(pet)/pet/kits/page";
import PetKitPage, {
  generateMetadata as petKitMetadata,
} from "@/app/(pet)/pet/kits/[slug]/page";
import GiftCardPage from "@/app/(shared)/gift-card/page";
import { prepareGiftCardPurchase } from "@/app/(shared)/gift-card/actions";
import HumanPage from "@/app/(human)/human/page";
import HumanShopPage from "@/app/(human)/human/shop/page";
import HumanProductPage from "@/app/(human)/human/products/[slug]/page";
import PetPage from "@/app/(pet)/pet/page";
import PetProductPage from "@/app/(pet)/pet/products/[slug]/page";
import CatsPage from "@/app/(pet)/pet/cats/page";
import DogsPage from "@/app/(pet)/pet/dogs/page";
import HumanQuizPage from "@/app/(human-quiz)/human/quiz/page";
import PetQuizPage from "@/app/(pet-quiz)/pet/quiz/page";
import OfferPage from "@/app/(shared)/offers/[oferta]/page";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { QuizResultHuman } from "@/components/commerce/quiz/quiz-result-human";
import { QuizResultPet } from "@/components/commerce/quiz/quiz-result-pet";
import {
  evaluateQuizRecommendation,
  getQuiz,
  listQuizzes,
  type QuizRecommendationResult,
} from "@/lib/quiz";
import { getAllKits, getAllProducts } from "@/data/products";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

vi.mock("@/components/brand/newsletter/actions", () => ({
  subscribeNewsletter: vi.fn().mockResolvedValue({ success: true }),
  subscribe: vi.fn().mockResolvedValue({ success: true }),
}));

const KIT_OR_GIFT_HREF = /(\/kits|\/gift-card)/;
const KIT_OR_GIFT_TEXT = /\bkits?\b|gift ?cards?|gift sets?|bundles?|\bduo\b/i;

function expectNoKitOrGiftEntryPoints(root: ParentNode = document.body) {
  const hrefs = Array.from(root.querySelectorAll("a[href]")).map(
    (a) => a.getAttribute("href") ?? ""
  );
  expect(hrefs.filter((href) => KIT_OR_GIFT_HREF.test(href))).toEqual([]);

  const labels = Array.from(root.querySelectorAll("a, button")).map(
    (el) => `${el.textContent ?? ""} ${el.getAttribute("aria-label") ?? ""}`
  );
  expect(labels.filter((label) => KIT_OR_GIFT_TEXT.test(label))).toEqual([]);
}

afterEach(() => cleanup());

describe("W4-40 launch switches", () => {
  it("ship disabled", () => {
    expect(KITS_ENABLED).toBe(false);
    expect(GIFT_CARD_ENABLED).toBe(false);
  });
});

describe("W4-40 kit and gift-card routes are unreachable", () => {
  const slugParams = { params: Promise.resolve({ slug: "energy-duo" }) };

  it.each([
    ["/human/kits", () => HumanKitsPage()],
    ["/human/kits/[slug]", () => HumanKitPage(slugParams)],
    ["/pet/kits", () => PetKitsPage()],
    ["/pet/kits/[slug]", () => PetKitPage(slugParams)],
    ["/gift-card", () => GiftCardPage()],
  ])("%s calls notFound", async (_route, run) => {
    await expect(run()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("kit detail metadata does not touch the catalog", async () => {
    await expect(humanKitMetadata(slugParams)).rejects.toThrow(
      "NEXT_NOT_FOUND"
    );
    expect(await petKitMetadata(slugParams)).toEqual({});
  });

  it("the gift-card server action refuses to run", async () => {
    await expect(prepareGiftCardPurchase({})).rejects.toThrow();
  });
});

describe("W4-40 pages render without kit or gift-card entry points", () => {
  it.each(["human", "pet"] as const)("%s header menu", (variant) => {
    render(<Header variant={variant} />);
    fireEvent.click(screen.getByRole("button", { name: /open.*menu/i }));
    expectNoKitOrGiftEntryPoints();
  });

  const cases: Array<[string, () => Promise<React.ReactElement>]> = [
    ["/human", () => HumanPage()],
    ["/human/shop", () => HumanShopPage()],
    [
      "/human/products/biohack",
      () => HumanProductPage({ params: Promise.resolve({ slug: "biohack" }) }),
    ],
    ["/pet", () => PetPage()],
    [
      "/pet/products/more-good-years",
      () =>
        PetProductPage({
          params: Promise.resolve({ slug: "more-good-years" }),
        }),
    ],
    ["/pet/cats", () => CatsPage({ searchParams: Promise.resolve({}) })],
    ["/pet/dogs", () => DogsPage()],
    ["/human/quiz", () => HumanQuizPage()],
    ["/pet/quiz", () => PetQuizPage()],
  ];

  it("hides /offers while its content is still to be confirmed", async () => {
    await expect(
      OfferPage({ params: Promise.resolve({ oferta: "model" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it.each(cases)("%s", async (_route, build) => {
    render(await build());
    expectNoKitOrGiftEntryPoints();
  });

  it.each(["human", "pet"] as const)("footer (%s)", (line) => {
    render(<Footer line={line} />);
    expectNoKitOrGiftEntryPoints();
  });
});

describe("W4-40 quiz recommends individual products only", () => {
  const answerSets = [
    { goal: "daily-energy" },
    { goal: "skin-hair-nails" },
    { goal: "healthy-aging" },
    { goal: "focus-recovery" },
    { ageGroup: "senior", concern: "joints-mobility" },
    { concern: "calm-composure" },
    { concern: "cognitive-sharpness" },
    { concern: "calm-stress" },
    { concern: "joints-jumping" },
    {},
  ];

  it("the engine never returns a kit, a kit alternative or kit copy", async () => {
    for (const quiz of listQuizzes()) {
      for (const answers of answerSets) {
        const result = await evaluateQuizRecommendation(quiz, answers);
        expect(result.recommendedKitSlug).toBeUndefined();
        expect(
          (result.alternatives ?? []).filter((alt) => alt.type === "kit")
        ).toEqual([]);
        const copy = [result.headline, ...result.reasons].join(" ");
        expect(copy).not.toMatch(KIT_OR_GIFT_TEXT);
        expect(result.recommendedProductSlug).toBeDefined();
      }
    }
  });

  const kitRecommendation: QuizRecommendationResult = {
    recommendedKitSlug: "energy-duo",
    recommendedProductSlug: "biohack",
    secondaryProductSlug: "renew",
    headline: "Based on your answers.*",
    reasons: ["Reason.*"],
    alternatives: [
      { title: "Choose Full Routine", type: "kit", slug: "full-routine" },
      { title: "Just BioHack", type: "product", slug: "biohack" },
    ],
  };
  const productsMap = Object.fromEntries(
    getAllProducts().map((p) => [p.slug, p])
  );
  const kitsMap = Object.fromEntries(getAllKits().map((k) => [k.slug, k]));

  it("QuizResultHuman hides a kit even when handed one", () => {
    render(
      <QuizResultHuman
        quiz={getQuiz("human")!}
        answers={{ goal: "daily-energy" }}
        recommendation={kitRecommendation}
        productsMap={productsMap}
        kitsMap={kitsMap}
        onRetake={vi.fn()}
        onEditAnswers={vi.fn()}
      />
    );
    expectNoKitOrGiftEntryPoints();
    expect(screen.queryByText(/kit price/i)).toBeNull();
    expect(screen.queryByText("The Energy Duo")).toBeNull();
    expect(
      screen.getByRole("button", { name: /add routine to cart/i })
    ).toBeDefined();
  });

  it("QuizResultHuman prices the routine it adds when there is no kit", () => {
    render(
      <QuizResultHuman
        quiz={getQuiz("human")!}
        answers={{ goal: "daily-energy" }}
        recommendation={kitRecommendation}
        productsMap={productsMap}
        kitsMap={kitsMap}
        onRetake={vi.fn()}
        onEditAnswers={vi.fn()}
      />
    );
    const total =
      productsMap.biohack.variants[0].price.amount +
      productsMap.renew.variants[0].price.amount;
    const card = screen
      .getByRole("button", { name: /add routine to cart/i })
      .closest(".rounded-card") as HTMLElement;
    expect(card.textContent).toContain("Your routine");
    expect(card.textContent).toContain(productsMap.biohack.name);
    expect(card.textContent).toContain(productsMap.renew.name);
    expect(card.textContent).toContain(`$${total.toFixed(2)}`);
  });

  it("QuizResultHuman adds the two recommended formulas, not a kit", async () => {
    const addLines = vi
      .spyOn(cartProvider, "addLines")
      .mockResolvedValue({} as never);
    render(
      <QuizResultHuman
        quiz={getQuiz("human")!}
        answers={{ goal: "daily-energy" }}
        recommendation={kitRecommendation}
        productsMap={productsMap}
        kitsMap={kitsMap}
        onRetake={vi.fn()}
        onEditAnswers={vi.fn()}
      />
    );
    fireEvent.click(
      screen.getByRole("button", { name: /add routine to cart/i })
    );
    await waitFor(() => expect(addLines).toHaveBeenCalledTimes(1));
    const lines = addLines.mock.calls[0][0];
    expect(lines.map((line) => line.variantId)).toEqual([
      productsMap.biohack.variants[0].id,
      productsMap.renew.variants[0].id,
    ]);
    addLines.mockRestore();
  });

  it("QuizResultPet hides a kit even when handed one", () => {
    render(
      <QuizResultPet
        quiz={getQuiz("dog")!}
        answers={{ petName: "Max", weightLbs: 35, ageGroup: "senior" }}
        recommendation={{
          ...kitRecommendation,
          recommendedKitSlug: "chew-oil",
          recommendedProductSlug: "more-good-years",
          secondaryProductSlug: "golden-years-oil",
        }}
        productsMap={productsMap}
        kitsMap={kitsMap}
        onRetake={vi.fn()}
        onEditAnswers={vi.fn()}
      />
    );
    expectNoKitOrGiftEntryPoints();
    expect(screen.queryByText(/kit price/i)).toBeNull();
  });
});
