// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  within,
} from "@testing-library/react";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
  }),
}));

import SubscribePage, {
  generateMetadata,
} from "@/app/(human)/human/subscribe/page";
import { Hero } from "@/app/(human)/human/subscribe/_components/hero";
import { SavingsPicker } from "@/app/(human)/human/subscribe/_components/savings-picker";
import { toBoxProducts } from "@/app/(human)/human/build-your-box/_components/box-math";
import { BottomCta } from "@/app/(human)/human/subscribe/_components/bottom-cta";
import { getSubscribeFaqs } from "@/app/(human)/human/subscribe/_components/subscribe-faq-data";
import {
  getSubscriptionDiscountPercentage,
  getProductSubscriptionDiscount,
  getUniqueSellingPlans,
} from "@/lib/subscriptions/plan-utils";
import { getDefaultMarket } from "@/lib/market/markets";
import type { Product } from "@/lib/contracts/catalog";

import { catalogProvider } from "@/lib/providers";
it("shows subscription formats with accessible pack photos", async () => {
  await renderSubscribe();
  expect(
    screen.getByRole("img", { name: /BioHack, Glow and Powerhouse/i })
  ).toBeTruthy();
});
it("keeps shopping available without eligible photos", async () => {
  const products = await catalogProvider.getProducts({ line: "human" });
  vi.spyOn(catalogProvider, "getProducts").mockResolvedValueOnce(
    products.map((p) =>
      p.format === "Capsules"
        ? { ...p, sellingPlans: [] }
        : { ...p, images: [] }
    )
  );
  await renderSubscribe();
  expect(screen.queryByRole("img", { name: /BioHack, Glow/i })).toBeNull();
  expect(document.querySelector("fieldset img")).toBeNull();
  expect(
    screen
      .getAllByRole("link", { name: /build your box/i })[0]
      .getAttribute("href")
  ).toBe("/human/build-your-box");
});
async function renderSubscribe() {
  const page = await SubscribePage();
  render(page);
  return document.body;
}

afterEach(() => {
  cleanup();
});

describe("W2-30 /human/subscribe metadata and SEO", () => {
  it("builds title, description and canonical path with derived discount from contract", async () => {
    const meta = await generateMetadata();
    expect(meta.title).toContain("Subscribe");
    expect(meta.title).toContain("Nadeon");
    expect(meta.title).toContain("15%");
    expect(String(meta.alternates?.canonical)).toMatch(/\/human\/subscribe$/);
  });
});

describe("W2-30 /human/subscribe structure and headings", () => {
  it("renders a single h1 heading for the hero", async () => {
    await renderSubscribe();
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toContain("Your routine,");
    expect(h1s[0].textContent).toContain("on autopilot");
  });

  it("renders all key section h2 headings", async () => {
    await renderSubscribe();
    const expectedHeadings = [
      "What you save",
      "Always in control",
      "Subscription FAQ",
      "Set it once. Save every time.",
    ];

    for (const text of expectedHeadings) {
      expect(
        screen.getByRole("heading", { name: new RegExp(text, "i") })
      ).toBeTruthy();
    }
  });

  it("does not render fixed design artifacts ([X], $XX, (example))", async () => {
    const body = await renderSubscribe();
    const text = body.textContent ?? "";
    expect(text).not.toContain("[X]");
    expect(text).not.toContain("$XX");
    expect(text).not.toContain("(example)");
  });
});

describe("W2-30 /human/subscribe CTAs and navigation", () => {
  it("renders hero CTAs linking to build-your-box and how-it-works", async () => {
    await renderSubscribe();
    const buildLinks = screen.getAllByRole("link", { name: /Build your box/i });
    expect(buildLinks.length).toBeGreaterThanOrEqual(1);
    expect(buildLinks[0].getAttribute("href")).toBe("/human/build-your-box");

    const howItWorksLink = screen.getByRole("link", { name: /How it works/i });
    expect(howItWorksLink.getAttribute("href")).toBe("#how-it-works");
  });

  it("renders bottom CTA buttons linking to build-your-box and quiz", async () => {
    await renderSubscribe();
    const quizLink = screen.getByRole("link", { name: /Take the quiz/i });
    expect(quizLink.getAttribute("href")).toBe("/human/quiz");
  });

  it("links to all FAQs in the FAQ section", async () => {
    await renderSubscribe();
    const faqLink = screen.getByRole("link", { name: /All FAQs/i });
    expect(faqLink.getAttribute("href")).toBe("/faq");
  });
});

describe("W2-30 /human/subscribe sections content", () => {
  it("shows the yearly saving and the box price for the chosen formula and rhythm", async () => {
    await renderSubscribe();
    // Opens on the same rhythm as Build your box.
    expect(
      (screen.getByRole("radio", { name: /60/ }) as HTMLInputElement).checked
    ).toBe(true);
    expect(screen.getByText("$117")).toBeTruthy();
    expect(screen.getByText(/2 jars every 60 days/)).toBeTruthy();
    expect(screen.getByText(/\$110\.50 per box/)).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: /Full Charge/ }));
    expect(screen.getByText("$124.20", { selector: "span" })).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: /90/ }));
    expect(screen.getByText(/3 jars every 90 days/)).toBeTruthy();
    expect(screen.getByText(/\$175\.95 per box/)).toBeTruthy();
    expect(screen.getByText("$124.20", { selector: "span" })).toBeTruthy();
  });

  it("lists only the formulas that can be subscribed to", async () => {
    await renderSubscribe();
    const rows = screen.getAllByRole("rowheader", { hidden: true });
    expect(rows.map((row) => row.textContent)).toEqual([
      "BioHack",
      "Full Charge",
      "Renew",
      "Glow",
      "Prime",
      "Powerhouse",
      "Daylight",
    ]);
    expect(document.body.textContent).not.toContain("$0.00");
  });

  it("demo offers only what the live account can do", async () => {
    await renderSubscribe();
    const demo = within(
      screen.getByRole("group", { name: "Subscription demo" })
    );
    expect(
      demo.queryByRole("button", { name: /change date|swap/i })
    ).toBeNull();

    fireEvent.click(demo.getByRole("button", { name: "Skip next box" }));
    expect(demo.getByRole("status").textContent).toMatch(/Next box skipped/);

    fireEvent.click(demo.getByRole("button", { name: "Pause" }));
    expect(demo.getByRole("status").textContent).toBe("Subscription paused.");
    expect(
      demo
        .getByRole("button", { name: "Skip next box" })
        .hasAttribute("disabled")
    ).toBe(true);
    fireEvent.click(demo.getByRole("button", { name: "Resume" }));

    fireEvent.click(demo.getByRole("button", { name: "Cancel" }));
    expect(demo.getByText("Cancelled")).toBeTruthy();
    fireEvent.click(demo.getByRole("button", { name: "Restart demo" }));
    expect(demo.getByText("Active")).toBeTruthy();
  });

  it("allows toggling FAQ accordion items", async () => {
    await renderSubscribe();
    const faqQuestion = screen.getByRole("button", {
      name: /When will I be charged\?/i,
    });
    expect(faqQuestion).toBeTruthy();

    fireEvent.click(faqQuestion);
    expect(screen.getByText(/^When each box ships/)).toBeTruthy();
  });
});

describe("W2-30 plan-utils unit tests without plans and with plans", () => {
  const dummyProductNoPlans: Product = {
    slug: "no-plans",
    handle: "no-plans",
    name: "No Plans Product",
    technicalName: "Test",
    line: "human",
    species: null,
    format: "Capsules",
    color: "var(--accent)",
    images: [],
    actives: [],
    serving: "2 capsules",
    servingsPerJar: 30,
    netWeight: "60g",
    variants: [],
    sellingPlans: [],
    benefits: [],
    howToUse: "Daily",
    faq: [],
    related: [],
    claims: [],
    dosingByWeight: [],
  };

  const dummyProductWithPlan: Product = {
    ...dummyProductNoPlans,
    slug: "with-plan",
    sellingPlans: [
      {
        id: "sp_1",
        name: "Monthly 20%",
        intervalDays: 30,
        discountPercentage: 20,
      },
      {
        id: "sp_2",
        name: "Every 60 days 20%",
        intervalDays: 60,
        discountPercentage: 20,
      },
    ],
  };

  it("returns null when product list is empty or products have no sellingPlans", () => {
    expect(getSubscriptionDiscountPercentage([])).toBeNull();
    expect(getSubscriptionDiscountPercentage([dummyProductNoPlans])).toBeNull();
    expect(getProductSubscriptionDiscount(dummyProductNoPlans)).toBeNull();
  });

  it("returns discount percentage when sellingPlans are present", () => {
    expect(getSubscriptionDiscountPercentage([dummyProductWithPlan])).toBe(20);
    expect(getProductSubscriptionDiscount(dummyProductWithPlan)).toBe(20);
  });

  it("returns empty selling plans array when products have no plans", () => {
    expect(getUniqueSellingPlans([])).toEqual([]);
    expect(getUniqueSellingPlans([dummyProductNoPlans])).toEqual([]);
  });

  it("deduplicates unique selling plans by intervalDays", () => {
    const plans = getUniqueSellingPlans([dummyProductWithPlan]);
    expect(plans).toHaveLength(2);
    expect(plans.map((p) => p.intervalDays)).toEqual([30, 60]);
  });
});

describe("W2-30 SavingsPicker without plans", () => {
  it("renders nothing when no formula can be subscribed to", () => {
    const { container } = render(
      <SavingsPicker
        products={toBoxProducts([])}
        intervals={[]}
        market={getDefaultMarket()}
      />
    );
    expect(container.innerHTML).toBe("");
  });
});

describe("W2-30 components omit percentage when discount is null", () => {
  it("Hero omits percentage when discountPercentage is null", () => {
    render(<Hero discountPercentage={null} />);
    expect(screen.getByText("SUBSCRIBE & SAVE")).toBeTruthy();
    expect(screen.queryByText(/SUBSCRIBE & SAVE \d+%/i)).toBeNull();
    expect(screen.getByText(/Save on every box/i)).toBeTruthy();
  });

  it("BottomCta omits percentage when discountPercentage is null", () => {
    render(<BottomCta discountPercentage={null} />);
    expect(screen.getByText(/^Save on every box/)).toBeTruthy();
    expect(screen.queryByText(/Save \d+% on every box/i)).toBeNull();
  });

  it("FAQ omits percentage when discountPercentage is null", () => {
    const questions = getSubscribeFaqs(null).map((faq) => faq.question);
    expect(questions).toContain(
      "Does the subscription discount stack with other offers?"
    );
    expect(questions.join()).not.toMatch(/\d+%/);
  });
});
