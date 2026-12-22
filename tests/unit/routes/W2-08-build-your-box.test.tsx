// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  within,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import BuildYourBoxPage, {
  generateMetadata,
} from "@/app/(human)/human/build-your-box/page";
import { BoxBuilder } from "@/app/(human)/human/build-your-box/_components/box-builder";
import {
  boxTotals,
  formatCents,
  frequencyOptions,
} from "@/app/(human)/human/build-your-box/_components/box-math";
import { startBoxSubscription } from "@/app/(human)/human/build-your-box/_components/actions";
import type { BoxProduct } from "@/app/(human)/human/build-your-box/_components/types";
import { catalogProvider } from "@/lib/providers";
import { cartProvider } from "@/lib/providers/client";
import { DEFAULT_MARKET } from "@/lib/market/markets";
import type { Market } from "@/lib/market/types";

const PRODUCTS: BoxProduct[] = [
  {
    slug: "biohack",
    name: "BioHack",
    technicalName: "NMN 500 mg",
    format: "Capsules",
    listPrice: 59,
    plans: [
      { intervalDays: 30, discountPercentage: 15 },
      { intervalDays: 60, discountPercentage: 15 },
      { intervalDays: 90, discountPercentage: 15 },
    ],
  },
  {
    slug: "renew",
    name: "Renew",
    technicalName: "NAD+ + Resveratrol",
    format: "Capsules",
    listPrice: 65,
    plans: [
      { intervalDays: 30, discountPercentage: 15 },
      { intervalDays: 60, discountPercentage: 15 },
      { intervalDays: 90, discountPercentage: 15 },
    ],
  },
  {
    slug: "prime",
    name: "Prime",
    technicalName: "Pure NAD+ powder",
    format: "Powders",
    listPrice: 49,
    plans: [
      { intervalDays: 30, discountPercentage: 15 },
      { intervalDays: 60, discountPercentage: 15 },
    ],
  },
];

const FREQUENCIES = [30, 60, 90];

function renderBuilder() {
  return render(
    <BoxBuilder
      products={PRODUCTS}
      frequencies={FREQUENCIES}
      market={DEFAULT_MARKET}
    />
  );
}

/** Adds BioHack and Renew through the real '+ Add' buttons. */
function renderWithTwoFormulas() {
  renderBuilder();
  fireEvent.click(screen.getByRole("button", { name: "Add BioHack" }));
  fireEvent.click(screen.getByRole("button", { name: "Add Renew" }));
}

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

describe("W2-08: /human/build-your-box math and formatting", () => {
  it("computes list, subscription and savings in integer cents", () => {
    const lines = [
      { product: PRODUCTS[0], quantity: 2 },
      { product: PRODUCTS[1], quantity: 2 },
    ];
    const totals = boxTotals(lines, 60);
    expect(totals.listCents).toBe(24800);
    expect(totals.subscriptionCents).toBe(21080);
    expect(totals.savingsCents).toBe(3720);
  });

  it("formats money in USD with en-US formatting even when given a non-USD market object", () => {
    expect(formatCents(21080, DEFAULT_MARKET)).toBe("$210.80");
    const eur: Market = {
      ...DEFAULT_MARKET,
      currency: { ...DEFAULT_MARKET.currency, code: "EUR", symbol: "€" },
      locale: "de-DE",
    };
    expect(formatCents(21080, eur)).toBe("$210.80");
  });

  it("offers only frequencies every product sells and the subscription allows", () => {
    expect(frequencyOptions(PRODUCTS, [30, 60, 90, 120, 180])).toEqual([
      30, 60,
    ]);
  });
});

describe("W2-08: /human/build-your-box route", () => {
  it("generates metadata through lib/seo", async () => {
    const metadata = await generateMetadata();
    expect(metadata.title).toContain("Build your box");
    expect(metadata.title).toContain("Nadeon");
    expect(metadata.description).toContain("Pick your formulas");
  });

  it("renders the page from mock providers with breadcrumb, h1 and JSON-LD", async () => {
    const page = await BuildYourBoxPage();
    const { container } = render(page);

    expect(
      screen.getByRole("heading", { level: 1, name: "Build your box" })
    ).toBeTruthy();
    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Home" })).toBeTruthy();
    expect(
      container.querySelector("#build-your-box-structured-data")?.textContent
    ).toContain("BreadcrumbList");
    expect(
      screen.getByRole("heading", { name: "Choose your formulas" })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Review your box" })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Subscription questions" })
    ).toBeTruthy();
  });

  it("uses the human catalog for formula cards, with no placeholder text", async () => {
    const page = await BuildYourBoxPage();
    const { container } = render(page);
    const visible = container.cloneNode(true) as HTMLElement;
    visible.querySelectorAll("script").forEach((node) => node.remove());
    const text = visible.textContent ?? "";
    expect(text).not.toContain("[");
    expect(text).not.toContain("$XX");
    expect(text).not.toContain("(example)");
    const mockProducts = await catalogProvider.getProducts({ line: "human" });
    for (const product of mockProducts) {
      const heading = screen.queryByRole("heading", { name: product.name });
      expect(Boolean(heading), product.name).toBe(
        product.sellingPlans.length > 0
      );
    }
  });

  it("offers frequencies even when the catalog has formulas without a selling plan", async () => {
    const products = await catalogProvider.getProducts({ line: "human" });
    expect(products.some((p) => p.sellingPlans.length === 0)).toBe(true);
    render(await BuildYourBoxPage());
    expect(
      screen.getAllByRole("radio").map((r) => r.getAttribute("value"))
    ).toEqual(["30", "60", "90"]);
  });
});

describe("W2-08: /human/build-your-box controls (catalog section 5.2)", () => {
  it("starts with no formula selected and the Start button disabled", () => {
    renderBuilder();
    expect(screen.queryAllByRole("button", { name: "Remove" })).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Add BioHack" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Start my subscription" })
    ).toHaveProperty("disabled", true);
  });

  it("does not render Skip, Pause or Cancel controls", () => {
    renderBuilder();
    expect(screen.queryByText("Skip, pause or cancel anytime")).toBeNull();
    expect(screen.queryByText("Pause")).toBeNull();
    expect(screen.queryByText("Cancel")).toBeNull();
  });

  it("'+ Add' adds a formula with the default quantity for the frequency", () => {
    renderBuilder();
    fireEvent.click(screen.getByRole("button", { name: "Add Prime" }));
    expect(
      screen.getByRole("button", {
        name: "Prime added to box, press to remove",
      })
    ).toBeTruthy();
    const group = screen.getByRole("group", { name: "Quantity of Prime" });
    expect(
      within(group).getByRole("button", { name: "Increase Prime quantity" })
    ).toBeTruthy();
    expect(within(group).getByText("2")).toBeTruthy();
  });

  it("'✓ Added' and 'Remove' both take a formula out of the box", () => {
    renderWithTwoFormulas();
    fireEvent.click(
      screen.getByRole("button", {
        name: "BioHack added to box, press to remove",
      })
    );
    expect(screen.getByRole("button", { name: "Add BioHack" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    expect(screen.getByRole("button", { name: "Add Renew" })).toBeTruthy();
  });

  it("quantity steppers change the line within 1 to 6 jars", () => {
    renderWithTwoFormulas();
    const group = screen.getByRole("group", { name: "Quantity of BioHack" });
    fireEvent.click(
      within(group).getByRole("button", { name: "Increase BioHack quantity" })
    );
    expect(within(group).getByText("3")).toBeTruthy();
    fireEvent.click(
      within(group).getByRole("button", { name: "Decrease BioHack quantity" })
    );
    fireEvent.click(
      within(group).getByRole("button", { name: "Decrease BioHack quantity" })
    );
    fireEvent.click(
      within(group).getByRole("button", { name: "Decrease BioHack quantity" })
    );
    expect(within(group).getByText("1")).toBeTruthy();
  });

  it("frequency options are radios inside a fieldset with a legend", () => {
    renderBuilder();
    const fieldset = screen.getByRole("group", {
      name: "Choose your frequency",
    });
    expect(fieldset.tagName).toBe("FIELDSET");
    const radios = within(fieldset).getAllByRole("radio");
    expect(radios).toHaveLength(3);
    expect(screen.getByRole("radio", { name: /60 days/ })).toHaveProperty(
      "checked",
      true
    );
  });

  it("changing frequency resets quantities to the new supply", () => {
    renderWithTwoFormulas();
    fireEvent.click(screen.getByRole("radio", { name: /30 days/ }));
    const group = screen.getByRole("group", { name: "Quantity of BioHack" });
    expect(within(group).getByText("1")).toBeTruthy();
  });

  it("'Start my subscription' is a button, disabled with nothing selected", () => {
    renderWithTwoFormulas();
    const start = screen.getByRole("button", { name: "Start my subscription" });
    expect(start.tagName).toBe("BUTTON");
    expect(start).toHaveProperty("disabled", false);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    expect(
      screen.getByRole("button", { name: "Start my subscription" })
    ).toHaveProperty("disabled", true);
  });

  it("puts the chosen formulas in the shopper's browser cart", async () => {
    const addLines = vi
      .spyOn(cartProvider, "addLines")
      .mockResolvedValue({} as never);
    renderWithTwoFormulas();
    fireEvent.click(
      screen.getByRole("button", { name: "Start my subscription" })
    );
    await waitFor(() => expect(addLines).toHaveBeenCalledTimes(1));
    expect(addLines.mock.calls[0][0]).toHaveLength(2);
  });

  it("the FAQ item is a native disclosure with its answer", async () => {
    const page = await BuildYourBoxPage();
    render(page);
    const summary = screen
      .getByText("Can I change my formulas later?")
      .closest("summary");
    expect(summary).toBeTruthy();
    expect(summary?.closest("details")).toBeTruthy();
    expect(
      screen.getByText(/Add, remove or swap formulas from your account/)
    ).toBeTruthy();
  });
});

describe("W2-08: startBoxSubscription server action", () => {
  it("rejects malformed input", async () => {
    const result = await startBoxSubscription({ intervalDays: 60, items: [] });
    expect(result.ok).toBe(false);
  });

  it("rejects a slug that is not in the human catalog", async () => {
    const result = await startBoxSubscription({
      intervalDays: 60,
      items: [{ slug: "does-not-exist", quantity: 1 }],
    });
    expect(result.ok).toBe(false);
  });

  it("resolves variant and selling plan on the server", async () => {
    const result = await startBoxSubscription({
      intervalDays: 60,
      items: [{ slug: "biohack", quantity: 2 }],
    });
    const products = await catalogProvider.getProducts({ line: "human" });
    const biohack = products.find((p) => p.slug === "biohack")!;
    expect(result).toEqual({
      ok: true,
      lines: [
        {
          variantId: biohack.variants.find((v) => v.jars === 1)!.id,
          quantity: 2,
          sellingPlanId: biohack.sellingPlans.find(
            (p) => p.intervalDays === 60
          )!.id,
        },
      ],
    });
  });
});
