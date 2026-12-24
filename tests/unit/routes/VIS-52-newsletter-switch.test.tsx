// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { subscribeNewsletter } from "@/components/brand/newsletter/actions";
import { Newsletter } from "@/components/brand/newsletter";
import { DeferredNewsletter } from "@/components/brand/newsletter/deferred-newsletter";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { FirstVisitPopup } from "@/components/layout/popup";
import { ConsentProvider } from "@/lib/consent";
import { QuizHeader } from "@/components/commerce/quiz/quiz-header";
import { QuizResultPet, QuizStart } from "@/components/commerce/quiz";
import { Hero } from "@/app/(human)/human/_components/hero";
import { BottomCta } from "@/app/(human)/human/_components/bottom-cta";
import HumanPage from "@/app/(human)/human/page";
import { QuizBanner } from "@/app/(human)/human/shop/_components/quiz-banner";
import { BottomCtaBanner } from "@/app/(pet)/pet/_components/bottom-cta-banner";
import { JournalBrowser } from "@/app/(shared)/journal/_components/journal-browser";
import { SIGNUP_RECEIVED } from "@/lib/forms/newsletter";
import { contentProvider, formsProvider } from "@/lib/providers";
import { HumanQuizResult } from "@/app/(human-quiz)/human/quiz/_components/human-quiz-result";
import { getAllProducts } from "@/data/products";
import { toQuizProducts } from "@/lib/quiz/human";
import { getQuiz, type QuizRecommendationResult } from "@/lib/quiz";

const launch = vi.hoisted(() => ({ newsletter: false }));
vi.mock("@/lib/launch", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/launch")>();
  return {
    ...original,
    get NEWSLETTER_ENABLED() {
      return launch.newsletter;
    },
  };
});

const dogQuiz = getQuiz("dog")!;
const recommendation: QuizRecommendationResult = {
  recommendedProductSlug: "biohack",
  headline: "Based on your answers",
  reasons: [],
};
const human = (
  <HumanQuizResult
    answers={{
      goal: "energy",
      want: "am",
      how: "caps",
      vitd: "yes",
      size: "2",
    }}
    products={toQuizProducts(getAllProducts())}
    onEdit={vi.fn()}
    onRetake={vi.fn()}
  />
);
const pet = (
  <QuizResultPet
    quiz={dogQuiz}
    answers={{ petName: "Max", weightLbs: 35, concern: "joints-mobility" }}
    recommendation={recommendation}
    onRetake={vi.fn()}
    onEditAnswers={vi.fn()}
  />
);
const popup = (
  <ConsentProvider>
    <FirstVisitPopup forceOpen variant="human" />
  </ConsentProvider>
);

async function journal() {
  const [page, articles] = await Promise.all([
    contentProvider.getJournalPage("human"),
    contentProvider.listJournalArticles("human"),
  ]);
  return <JournalBrowser page={page!} articles={articles} />;
}

const places: [string, () => React.ReactNode | Promise<React.ReactNode>][] = [
  ["Human footer", () => <Footer line="human" />],
  ["Pet footer", () => <Footer line="pet" />],
  ["Human announcement bar", () => <AnnouncementBar line="human" />],
  ["Pet announcement bar", () => <AnnouncementBar line="pet" />],
  ["page newsletter", () => <Newsletter />],
  ["popup", () => popup],
  ["Human hero", () => <Hero />],
  ["Human bottom CTA", () => <BottomCta />],
  ["Human home", () => HumanPage()],
  ["shop quiz banner", () => <QuizBanner />],
  ["Pet bottom CTA", () => <BottomCtaBanner />],
  ["journal", journal],
  ["quiz header", () => <QuizHeader />],
  ["Pet quiz start", () => <QuizStart quiz={dogQuiz} onStart={vi.fn()} />],
  ["Human quiz result", () => human],
  ["Pet quiz result", () => pet],
];

const emailFields = () => document.querySelectorAll('input[type="email"]');

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("newsletter switched off", () => {
  beforeEach(() => {
    launch.newsletter = false;
  });

  it.each(places)(
    "%s has no signup field and no coupon promise",
    async (_, ui) => {
      render(<>{await ui()}</>);
      expect(emailFields()).toHaveLength(0);
      expect(document.body.textContent).not.toMatch(
        /10%|newsletter|quiz (code|discount)|inbox/i
      );
    }
  );

  it("leaves nothing behind where the page form and the popup were", () => {
    const { container } = render(
      <>
        <Newsletter />
        <DeferredNewsletter />
        {popup}
      </>
    );
    expect(container.innerHTML).toBe("");
  });

  it("refuses a direct submission without reaching the provider", async () => {
    const subscribe = vi.spyOn(formsProvider, "subscribe");
    const result = await subscribeNewsletter(
      "human-footer",
      "alex@example.com",
      {}
    );
    expect(result.success).toBe(false);
    expect(subscribe).not.toHaveBeenCalled();
  });

  it("keeps the subscription discount in the announcement bar", () => {
    render(<AnnouncementBar line="human" />);
    expect(
      screen.getAllByRole("link", { name: "SUBSCRIBE & SAVE 15%" }).length
    ).toBeGreaterThan(0);
  });
});

describe("newsletter switched on", () => {
  beforeEach(() => {
    launch.newsletter = true;
  });

  it.each(places)("%s shows the coupon offer", async (_, ui) => {
    render(<>{await ui()}</>);
    expect(document.body.textContent).toMatch(/10%/);
  });

  it.each([
    ["Human", human, "human-quiz"],
    ["Pet", pet, "pet-quiz"],
  ])(
    "%s quiz offers the newsletter and coupon, not an emailed routine",
    async (_, ui, source) => {
      const subscribe = vi.spyOn(formsProvider, "subscribe");
      render(ui);
      expect(
        screen.getByRole("heading", { name: "Get 10% off your first order" })
      ).toBeTruthy();
      expect(document.body.textContent).not.toMatch(
        /email your routine|save your routine|plan to my inbox|dose chart, reminders|valid for 7 days/i
      );

      fireEvent.change(screen.getByLabelText("Email address"), {
        target: { value: "alex@example.com" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Get 10% off" }));

      expect(await screen.findByText(SIGNUP_RECEIVED)).toBeTruthy();
      expect(subscribe).toHaveBeenCalledWith(source, "alex@example.com", true, {
        honeypot: undefined,
        turnstileToken: "",
      });
    }
  );

  it.each([
    ["Human", human],
    ["Pet", pet],
  ])("%s quiz shows an error when the signup fails", async (_, ui) => {
    vi.spyOn(formsProvider, "subscribe").mockRejectedValue(new Error("down"));
    render(ui);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Get 10% off" }));

    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toMatch(/try again/i)
    );
    expect(screen.queryByText(/check your inbox/i)).toBeNull();
    expect(
      (screen.getByLabelText("Email address") as HTMLInputElement).value
    ).toBe("alex@example.com");
  });
});
