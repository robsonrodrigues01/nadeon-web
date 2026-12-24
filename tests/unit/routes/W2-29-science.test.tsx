// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  render,
  screen,
  cleanup,
  within,
  fireEvent,
} from "@testing-library/react";
import SciencePage, { generateMetadata } from "@/app/(shared)/science/page";
import { STUDIES } from "@/app/(shared)/science/_components/research-data";
import { catalogProvider, labsProvider } from "@/lib/providers";
import type { LabLot } from "@/lib/contracts/labs";

async function renderScience() {
  render(await SciencePage());
  return document.body;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("W2-29 /science metadata", () => {
  it("builds title and canonical path from lib/seo", async () => {
    const meta = await generateMetadata();
    expect(meta.title).toContain("Science");
    expect(meta.title).toContain("Nadeon");
    expect(String(meta.alternates?.canonical)).toMatch(/\/science$/);
  });
});

describe("W2-29 /science content", () => {
  it("renders the hero heading as the only h1", async () => {
    await renderScience();
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("The science of NAD+");
  });

  it("renders the sections in the approved order", async () => {
    await renderScience();
    const main = within(screen.getByRole("main"));
    expect(
      main
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent)
    ).toEqual([
      "A coenzyme with a big job",
      "From capsule to coenzyme",
      "NAD+ and age",
      "What the research says",
      "Ingredients, explained",
      "How we test",
      "Science questions",
      "Start your routine today.",
    ]);
  });

  it("hides the ingredients section when no formula has a dose", async () => {
    vi.spyOn(catalogProvider, "getProducts").mockResolvedValue([]);
    await renderScience();
    expect(screen.queryByRole("table")).toBeNull();
    expect(
      screen.queryByRole("heading", { name: "Ingredients, explained" })
    ).toBeNull();
  });

  it("compares the dose of each formula in a table with headers", async () => {
    await renderScience();
    const table = within(
      screen.getByRole("table", { name: "Ingredients, explained" })
    );
    expect(
      table.getAllByRole("columnheader").map((header) => header.textContent)
    ).toEqual([
      "Ingredient",
      "What it is",
      "Why we use it",
      "Formula",
      "Amount",
    ]);
    const doses = table.getAllByRole("rowgroup").flatMap((group) => {
      const name = within(group).queryByRole("rowheader");
      if (!name) return [];
      return within(group)
        .getAllByRole("link")
        .map((link) => [
          within(name).getByRole("heading", { level: 3 }).textContent,
          link.textContent,
          link.getAttribute("href"),
          link.closest("tr")?.lastElementChild?.textContent,
        ]);
    });
    expect(doses).toEqual([
      ["NMN", "BioHack", "/human/products/biohack", "500 mg"],
      ["NMN", "Full Charge", "/human/products/full-charge", "500 mg"],
      ["NMN", "Glow", "/human/products/glow", "250 mg"],
      ["NMN", "BioHack Powder", "/human/products/biohack-powder", "500 mg"],
      ["NAD+", "Renew", "/human/products/renew", "500 mg"],
      ["NAD+", "Prime", "/human/products/prime", "250 mg"],
      ["Resveratrol", "Full Charge", "/human/products/full-charge", "100 mg"],
      ["Resveratrol", "Renew", "/human/products/renew", "250 mg"],
      ["TMG", "Full Charge", "/human/products/full-charge", "250 mg"],
    ]);
  });

  it("opens and closes each ingredient on phones with the same doses", async () => {
    await renderScience();
    const items = Array.from(
      document.querySelectorAll<HTMLDetailsElement>("#ingredients details")
    );
    expect(
      items.map((item) => item.querySelector("summary")?.textContent)
    ).toEqual(["NMN", "NAD+", "Resveratrol", "TMG"]);
    expect(items.map((item) => item.open)).toEqual([true, false, false, false]);

    const tmg = items[3];
    fireEvent.click(tmg.querySelector("summary") as HTMLElement);
    expect(tmg.open).toBe(true);
    expect(within(tmg).getByText("What it is")).toBeTruthy();
    expect(within(tmg).getByText("Supports normal methylation.*")).toBeTruthy();
    const link = within(tmg).getByRole("link");
    expect(link.textContent).toBe("Full Charge250 mg");
    expect(link.getAttribute("href")).toBe("/human/products/full-charge");
  });

  it("describes the plant photos next to the ingredients they explain", async () => {
    await renderScience();
    for (const [photo, caption] of [
      ["Red grapes held in two hands", "Resveratrol is found in grape skins."],
      [
        "Beets with purple stems in a colander",
        "TMG was first found in beets.",
      ],
    ]) {
      const figure = screen.getByText(caption).closest("figure");
      expect(
        within(figure as HTMLElement).getByRole("img", { name: photo })
      ).toBeTruthy();
    }
  });

  it("takes ingredient doses from the catalog and hides empty ingredients", async () => {
    const products = await catalogProvider.getProducts({ line: "human" });
    vi.spyOn(catalogProvider, "getProducts").mockResolvedValue(
      products
        .filter((product) => product.slug === "biohack")
        .map((product) => ({
          ...product,
          actives: [{ name: "NMN", amount: "750 mg" }],
        }))
    );
    await renderScience();
    const table = within(
      screen.getByRole("table", { name: "Ingredients, explained" })
    );
    expect(table.getAllByRole("rowheader")).toHaveLength(1);
    expect(table.getByRole("cell", { name: "750 mg" })).toBeTruthy();
  });

  it("lists only formulas with a numeric dose", async () => {
    await renderScience();
    const text = document.getElementById("ingredients")?.textContent ?? "";
    for (const cosmetic of [
      "Fresh Start",
      "Double Shot",
      "Cold Brew",
      "Day Shift",
      "Night Shift",
    ]) {
      expect(text).not.toContain(cosmetic);
    }
  });

  it("wraps asterisk claims in the Claim component (asterisk kept)", async () => {
    const body = await renderScience();
    expect(
      within(body).getByText(
        "NAD+ helps your cells turn the food you eat into usable energy inside the mitochondria.*"
      )
    ).toBeTruthy();
  });

  it("links the three NAD+ roles to the cell without repeating the name", async () => {
    await renderScience();
    const cell = within(
      screen.getByRole("region", { name: "A coenzyme with a big job" })
    );
    expect(cell.getByRole("img", { name: /mitochondrion/i })).toBeTruthy();
    expect(
      cell.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    ).toEqual([
      "Energy metabolism",
      "Cellular maintenance",
      "Sirtuin activity",
    ]);
    expect(cell.queryByText("Nicotinamide adenine dinucleotide")).toBeNull();
  });

  it("shows the NMN pathway in four steps with the checked wording", async () => {
    await renderScience();
    const pathway = within(
      screen.getByRole("region", { name: "From capsule to coenzyme" })
    );
    const steps = pathway
      .getAllByRole("heading", { level: 3 })
      .flatMap((heading) => heading.closest("li") ?? []);
    expect(steps).toHaveLength(4);
    for (const [index, [name, text]] of [
      [
        "You take it",
        "NMN (nicotinamide mononucleotide) is a compound related to vitamin B3, taken as a capsule or powder.",
      ],
      [
        "Your body takes it in",
        "Your body can convert NMN into related forms of vitamin B3 before cells take it up, and researchers are still studying the exact route.",
      ],
      [
        "One enzyme step",
        "Inside cells, enzymes called NMNAT join NMN to a building block from ATP. That single step makes NAD+.",
      ],
      [
        "Cells put it to work",
        "NAD+ supports energy metabolism and normal cellular upkeep.*",
      ],
    ].entries()) {
      const step = within(steps[index]);
      expect(step.getByRole("heading", { level: 3, name })).toBeTruthy();
      expect(step.getByText(text)).toBeTruthy();
    }
    expect(
      pathway.getByText(
        /Studies have not shown that taking NMN works better than every other form of B3\.$/
      )
    ).toBeTruthy();
  });

  it("lets keyboard users pause the pathway animation", async () => {
    await renderScience();
    const pause = screen.getByRole("checkbox", { name: "Pause animation" });
    expect((pause as HTMLInputElement).checked).toBe(false);
    fireEvent.click(pause);
    expect((pause as HTMLInputElement).checked).toBe(true);
  });

  it("loads only the opening image with priority", async () => {
    await renderScience();
    const eager = Array.from(document.querySelectorAll("main img")).filter(
      (image) =>
        image.getAttribute("loading") !== "lazy" ||
        image.getAttribute("fetchpriority") === "high"
    );
    expect(eager).toHaveLength(1);
    expect(
      screen
        .getByRole("region", { name: "The science of NAD+" })
        .contains(eager[0])
    ).toBe(true);
  });

  it("shows the FDA disclaimer without a simulated decline curve", async () => {
    await renderScience();
    expect(
      screen.getAllByText(/These statements have not been evaluated/).length
    ).toBeGreaterThan(0);
    const section = screen.getByRole("region", { name: "NAD+ and age" });
    expect(within(section).queryByRole("figure")).toBeNull();
    expect(within(section).getByRole("list")).toBeTruthy();
  });

  it("shows two adults of different ages beside three qualified reasons", async () => {
    const body = await renderScience();
    const age = within(screen.getByRole("region", { name: "NAD+ and age" }));
    expect(
      age.getByRole("img", { name: /man and an older woman/i })
    ).toBeTruthy();
    expect(
      age.getByText(
        /^Animal studies and some small human studies report lower NAD\+ in certain older tissues\. Results in people are mixed, and a 2026 study found that NAD\+ in whole blood stayed stable with age\./
      )
    ).toBeTruthy();
    const reasons = within(age.getByRole("list")).getAllByRole("listitem");
    expect(reasons.map((reason) => reason.textContent)).toEqual([
      "More demandIn animal studies, an enzyme called CD38 becomes more active with age and uses up more NAD+. Evidence in people is still limited.",
      "Less recyclingThe salvage pathway that recycles NAD+ may work less efficiently over time.",
      "Daily habitsIn one study, older adults who exercised regularly had muscle NAD+ closer to that of younger adults.",
    ]);
    expect(body.textContent).not.toMatch(/PARP/);
  });

  it("shows a photo beside the questions and keeps the FDA notice", async () => {
    await renderScience();
    const questions = within(
      screen.getByRole("region", { name: "Science questions" })
    );
    expect(questions.getByRole("img", { name: /woman/i })).toBeTruthy();
    expect(
      questions.getByText(/These statements have not been evaluated/)
    ).toBeTruthy();
  });

  it("ends the page with a photo of products, the shop and the quiz", async () => {
    await renderScience();
    const sections = within(screen.getByRole("main")).getAllByRole("region");
    const last = sections[sections.length - 1];
    const cta = within(last);
    expect(cta.getByRole("img", { name: /BioHack/ })).toBeTruthy();
    expect(
      cta.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual(["/human/shop", "/human/quiz"]);
    expect(
      screen.queryByRole("region", { name: "Trust highlights" })
    ).toBeNull();
  });

  it("does not render design placeholders or fixed example text", async () => {
    const body = await renderScience();
    const text = body.textContent ?? "";
    expect(text).not.toContain("[X]");
    expect(text).not.toContain("$XX");
    expect(text).not.toContain("(example)");
  });
});

describe("W2-29 /science buttons and links (catalog 5.7)", () => {
  it("renders Shop NMN formulas as a link to the shop", async () => {
    await renderScience();
    const link = screen.getByRole("link", { name: "Shop NMN formulas" });
    expect(link.getAttribute("href")).toBe("/human/shop");
  });

  it("renders See lab results as a link to lab results", async () => {
    await renderScience();
    const link = screen.getByRole("link", { name: "See lab results" });
    expect(link.getAttribute("href")).toBe("/lab-results");
  });

  it("renders Shop by ingredient and Compare formulas as links", async () => {
    await renderScience();
    expect(
      screen
        .getByRole("link", { name: "Shop by ingredient" })
        .getAttribute("href")
    ).toBe("/human/shop");
    expect(
      screen
        .getByRole("link", { name: "Compare formulas" })
        .getAttribute("href")
    ).toBe("/human/compare");
  });

  it("renders All FAQs as a link to the FAQ page", async () => {
    await renderScience();
    expect(
      screen.getByRole("link", { name: "All FAQs" }).getAttribute("href")
    ).toBe("/faq");
  });
});

const lot: LabLot = {
  lotNumber: "TEST-LOT",
  productSlug: "biohack",
  productName: "BioHack",
  manufacturedDate: "2026-01-01",
  expiryDate: "2028-01-01",
  coaUrl: "https://example.com/coa.pdf",
  status: "passed",
  testResults: [],
};

describe("W2-29 /science lab reports", () => {
  it.each([
    ["there are no lots", []],
    ["the only lot is pending", [{ ...lot, status: "pending" as const }]],
    ["the only lot has no report", [{ ...lot, coaUrl: "" }]],
  ])("does not promise public reports when %s", async (_, lots) => {
    vi.spyOn(labsProvider, "listLots").mockResolvedValue(lots);
    const body = await renderScience();
    expect(screen.getByText("First lots publishing soon")).toBeTruthy();
    expect(body.textContent).not.toContain("Public lab reports");
    expect(body.textContent).not.toContain("Clifton");
  });
});

describe("W2-29 /science How we test", () => {
  const section = () => screen.getByRole("region", { name: "How we test" });

  it("shows only the three confirmed steps and how to find the lot without reports", async () => {
    vi.spyOn(labsProvider, "listLots").mockResolvedValue([]);
    await renderScience();
    const test = within(section());
    expect(
      test
        .getAllByRole("listitem")
        .map((li) => li.textContent?.replace(/^\d+/, ""))
    ).toEqual([
      "We trace the raw material.",
      "An independent lab tests every lot.",
      "The lot number goes on the jar.",
    ]);
    expect(test.getByText("First lots publishing soon")).toBeTruthy();
    expect(
      test
        .getByRole("link", { name: "How to find your lot number" })
        .getAttribute("href")
    ).toBe("/lab-results#lot-number-hint");
    expect(test.queryByRole("link", { name: "Find my lot" })).toBeNull();
    expect(
      document
        .getElementById("ingredients")!
        .compareDocumentPosition(section()) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      section().compareDocumentPosition(
        screen.getByRole("region", { name: "Science questions" })
      ) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("links to the lookup once a report is published", async () => {
    vi.spyOn(labsProvider, "listLots").mockResolvedValue([lot]);
    await renderScience();
    const test = within(section());
    expect(
      test.getByRole("link", { name: "Find my lot" }).getAttribute("href")
    ).toBe("/lab-results");
    expect(test.queryByText("First lots publishing soon")).toBeNull();
    expect(
      test.queryByRole("link", { name: "How to find your lot number" })
    ).toBeNull();
  });
});

describe("W2-29 /science latest lab reports", () => {
  const region = () =>
    screen.queryByRole("region", { name: "Latest lab reports" });

  it.each([
    ["there are no lots", []],
    ["the only lot is pending", [{ ...lot, status: "pending" as const }]],
    ["the only lot failed", [{ ...lot, status: "failed" as const }]],
    ["the only lot has no report", [{ ...lot, coaUrl: "" }]],
    ["the lot is not a human product", [{ ...lot, productSlug: "unknown" }]],
  ])("stays hidden when %s", async (_, lots) => {
    vi.spyOn(labsProvider, "listLots").mockResolvedValue(lots);
    await renderScience();
    expect(region()).toBeNull();
  });

  it("shows only the newest passed lot of each product", async () => {
    vi.spyOn(labsProvider, "listLots").mockResolvedValue([
      lot,
      { ...lot, lotNumber: "NEW LOT", manufacturedDate: "2026-06-01" },
      {
        ...lot,
        lotNumber: "FAILED",
        manufacturedDate: "2026-09-01",
        status: "failed",
      },
    ]);
    await renderScience();
    const cards = within(region()!).getAllByRole("listitem");
    expect(cards).toHaveLength(1);
    const card = within(cards[0]);
    expect(card.getByText("Lot NEW LOT")).toBeTruthy();
    expect(
      card
        .getByRole("link", { name: "See report for BioHack" })
        .getAttribute("href")
    ).toBe("/lab-results?lot=NEW%20LOT");
  });
});

describe("W2-29 /science research", () => {
  it("draws one dot per person and marks who took NMN", async () => {
    await renderScience();
    for (const [name, people, tookNmn] of [
      ["Christen et al., 2026", 65, 15],
      ["Morifuji et al., 2024", 60, 30],
      ["Okabe et al., 2022", 30, 15],
    ] as const) {
      const study = screen.getByRole("article", { name });
      expect(study.querySelectorAll("circle")).toHaveLength(people);
      expect(study.querySelectorAll("circle[data-nmn]")).toHaveLength(tookNmn);
      // The drawing is hidden from screen readers, so the text must say the same.
      expect(study.textContent).toMatch(new RegExp(`^.*?${people} .*adults`));
      expect(study.textContent).toContain(`${tookNmn} of them took NMN.`);
    }
  });

  it("shows each approved study with its size, limit, funding and source", async () => {
    await renderScience();
    const research = within(
      screen.getByRole("region", { name: "What the research says" })
    );
    expect(
      research.getByText(/These studies did not test Nadeon products\./)
    ).toBeTruthy();
    const sources = {
      "Christen et al., 2026": "https://doi.org/10.1038/s42255-025-01421-8",
      "Morifuji et al., 2024": "https://doi.org/10.1007/s11357-024-01204-1",
      "Okabe et al., 2022": "https://doi.org/10.3389/fnut.2022.868640",
    };
    expect(research.getAllByRole("article")).toHaveLength(3);
    for (const [name, href] of Object.entries(sources)) {
      const study = within(research.getByRole("article", { name }));
      expect(study.getByText(/^\d+ .*adults/)).toBeTruthy();
      expect(
        study.getAllByRole("term").map((term) => term.textContent)
      ).toEqual(["What was measured", "What it found", "Limit", "Funding"]);
      for (const detail of study.getAllByRole("definition")) {
        expect(detail.textContent).not.toBe("");
      }
      expect(
        study
          .getByRole("link", { name: /^Read the study in / })
          .getAttribute("href")
      ).toBe(href);
    }
  });

  it("ends with what is known, what is not, and the review behind it", async () => {
    await renderScience();
    const research = within(
      screen.getByRole("region", { name: "What the research says" })
    );
    for (const [title, point] of [
      ["What we know so far", /no clear benefit for weight/],
      ["What we do not know yet", /when people take NMN for years/],
    ] as const) {
      const block = research.getByRole("heading", { level: 3, name: title })
        .parentElement as HTMLElement;
      expect(within(block).getByText(point)).toBeTruthy();
    }
    expect(
      research
        .getByRole("link", { name: /^Read the 2026 review/ })
        .getAttribute("href")
    ).toBe("https://doi.org/10.3390/nu18142251");
  });

  it("hides the section and its questions without approved studies", async () => {
    const approved = STUDIES.splice(0);
    try {
      await renderScience();
      expect(screen.queryByText("What the research says")).toBeNull();
      expect(
        screen.queryByText("Is there clinical research on NMN?")
      ).toBeNull();
      expect(
        screen.queryByText("Is it safe to take NMN long term?")
      ).toBeNull();
    } finally {
      STUDIES.push(...approved);
    }
  });
});

describe("W2-29 /science FAQ accordion", () => {
  it("uses buttons with aria-expanded and toggles the answer", async () => {
    await renderScience();
    const question = screen.getByRole("button", {
      name: /Is NMN the same as NAD\+\?/,
    });
    expect(question.tagName).toBe("BUTTON");
    expect(question.getAttribute("type")).toBe("button");
    expect(question.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(question);
    expect(question.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(/No\. NMN is a precursor/)).toBeNull();

    fireEvent.click(question);
    expect(question.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/No\. NMN is a precursor/)).toBeTruthy();
  });

  it("opens an approved answer for every question shown", async () => {
    await renderScience();
    const answers: Record<string, RegExp> = {
      "Is NMN the same as NAD+?": /^No\. NMN is a precursor/,
      "Is there clinical research on NMN?":
        /^Yes, but it is still early\. .* These studies did not test Nadeon products\.$/,
      "Is NMN better than NR?": /^There is no good evidence that it is\./,
      "Is it safe to take NMN long term?": /^Researchers do not know yet\./,
      "How much NMN is in BioHack?":
        /^BioHack has 500 mg of NMN per serving\. Check the label for the serving size\.$/,
      "Why do some formulas add resveratrol or TMG?":
        /^Resveratrol is a plant polyphenol often paired with NMN and NAD\+\. Research on taking either one together with NMN is still limited\. TMG supports normal methylation\.\*$/,
      "Should I talk to my doctor first?":
        /^Yes, especially if you are pregnant or nursing, take medication or have a medical condition\.$/,
    };
    const faq = within(
      screen.getByRole("region", { name: "Science questions" })
    );
    expect(
      faq
        .getAllByRole("heading", { level: 3 })
        .map((heading) => within(heading).getByRole("button").textContent)
        .map((text) => text?.replace(/[+−]$/, ""))
    ).toEqual(Object.keys(answers));

    for (const [name, answer] of Object.entries(answers)) {
      const question = faq.getByRole("button", { name });
      if (question.getAttribute("aria-expanded") === "false") {
        fireEvent.click(question);
      }
      expect(faq.getByRole("region", { name }).textContent).toMatch(answer);
    }
  });

  it("takes the BioHack dose from the catalog", async () => {
    const products = await catalogProvider.getProducts({ line: "human" });
    vi.spyOn(catalogProvider, "getProducts").mockResolvedValue(
      products.map((product) =>
        product.slug === "biohack"
          ? { ...product, actives: [{ name: "NMN", amount: "750 mg" }] }
          : product
      )
    );
    await renderScience();
    fireEvent.click(
      screen.getByRole("button", { name: "How much NMN is in BioHack?" })
    );
    expect(
      screen.getByText(/BioHack has 750 mg of NMN per serving/)
    ).toBeTruthy();
  });

  it.each([
    ["the product", null],
    ["a numeric dose", [{ name: "NMN", amount: "Nicotinamide" }]],
  ])("hides the BioHack question without %s", async (_, actives) => {
    const products = await catalogProvider.getProducts({ line: "human" });
    vi.spyOn(catalogProvider, "getProducts").mockResolvedValue(
      products.flatMap((product) => {
        if (product.slug !== "biohack") return [product];
        return actives ? [{ ...product, actives }] : [];
      })
    );
    await renderScience();
    expect(screen.queryByText("How much NMN is in BioHack?")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Should I talk to my doctor first?" })
    ).toBeTruthy();
  });
});
