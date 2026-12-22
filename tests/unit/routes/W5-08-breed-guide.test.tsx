// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import BreedGuidePage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/(pet)/pet/breeds/[raca]/page";
import { cartProvider } from "@/lib/providers/client";

// Kits e vale-presente ficam escondidos no lançamento; estes testes cobrem o código com eles ligados.
vi.mock("@/lib/launch", () => ({
  NEWSLETTER_ENABLED: true,
  KITS_ENABLED: true,
  GIFT_CARD_ENABLED: true,
  PENDING_CONTENT_PAGES_ENABLED: true,
}));

// Mock notFound
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("W5-08 /pet/breeds/[raca] Route & Semantic Controls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("exports valid metadata and static params for breed guide", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const meta = await generateMetadata({ params });
    expect(JSON.stringify(meta.title)).toMatch(/labrador retriever/i);

    const staticParams = await generateStaticParams();
    expect(staticParams).toEqual(
      expect.arrayContaining([{ raca: "labrador-retriever" }])
    );
  });

  it("triggers notFound for unknown breed slug", async () => {
    const params = Promise.resolve({ raca: "non-existent-breed" });
    await expect(BreedGuidePage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("renders page with semantic hero, breadcrumbs, facts, and TOC", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    // H1 Heading
    expect(
      screen.getByRole("heading", { level: 1, name: /labrador retriever/i })
    ).toBeDefined();

    // Breadcrumbs
    const nav = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(nav).toBeDefined();
    expect(nav.textContent).toContain("Pet");
    expect(nav.textContent).toContain("Breed guides");
    expect(nav.textContent).toContain("Labrador Retriever");

    // Breed facts heading & items
    expect(
      screen.getByRole("heading", { level: 2, name: /breed facts/i })
    ).toBeDefined();
    expect(screen.getByText(/^size$/i)).toBeDefined();
    expect(screen.getByText(/^weight range$/i)).toBeDefined();

    // Facts are unconfirmed in provider and MUST show 'To be confirmed'
    const unconfirmedElements = screen.getAllByText(/to be confirmed/i);
    expect(unconfirmedElements.length).toBeGreaterThan(0);

    // Table of contents navigation
    expect(
      screen.getByRole("navigation", { name: /in this guide/i })
    ).toBeDefined();
  });

  it("renders Section 5 required buttons: Take the quiz, All breed guides, Shop all for dogs, Add kit to cart", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    // Take the quiz (links to /pet/quiz)
    const quizLinks = screen.getAllByRole("link", {
      name: /take the (60-second )?quiz/i,
    });
    expect(quizLinks.length).toBeGreaterThan(0);
    expect(quizLinks[0].getAttribute("href")).toBe("/pet/quiz");

    // All breed guides (links to /pet/dogs)
    const allBreedsLink = screen.getByRole("link", {
      name: /all breed guides/i,
    });
    expect(allBreedsLink.getAttribute("href")).toBe("/pet/dogs");

    // Shop all for dogs (links to /pet/dogs)
    const shopDogsLink = screen.getByRole("link", {
      name: /shop all for dogs/i,
    });
    expect(shopDogsLink.getAttribute("href")).toBe("/pet/dogs");

    // Add kit to cart
    const addKitBtn = screen.getByRole("button", { name: /add kit to cart/i });
    expect(addKitBtn).toBeDefined();
  });

  it("adds kit to cart when clicking 'Add kit to cart'", async () => {
    const addKitSpy = vi
      .spyOn(cartProvider, "addKit")
      .mockResolvedValue({} as never);
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    const addKitBtn = screen.getByRole("button", { name: /add kit to cart/i });
    fireEvent.click(addKitBtn);

    expect(addKitSpy).toHaveBeenCalledTimes(1);
  });

  it("ensures related breed links point only to existing routes and not unbuilt breed guides", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    const relatedLinks = screen.getAllByRole("link", { name: /breed guide/i });
    for (const link of relatedLinks) {
      const href = link.getAttribute("href");
      // Must not link to unbuilt routes like /pet/breeds/golden-retriever or french-bulldog
      if (href?.startsWith("/pet/breeds/")) {
        expect(href).toBe("/pet/breeds/labrador-retriever");
      }
    }
  });

  it("renders all 6 guide sections and FAQ questions", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    expect(
      screen.getByRole("heading", { level: 2, name: /about the breed/i })
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /health topics by life stage/i,
      })
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: /weight & exercise/i })
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: /nutrition notes/i })
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: /supplement guide/i })
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: /when to see your vet/i })
    ).toBeDefined();

    expect(screen.getByText(/labrador questions/i)).toBeDefined();
  });

  it("does not render unconfirmed clinical advice, dosage claims or vet recommendations", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const page = await BreedGuidePage({ params });
    render(page);

    const bodyText = document.body.textContent || "";

    // Unconfirmed dosage statements
    expect(bodyText).not.toMatch(/dose is from the label/i);
    expect(bodyText).not.toMatch(/dose by weight/i);
    expect(bodyText).not.toMatch(/dose for your lab/i);

    // Unconfirmed health claims & kit formulation claims
    expect(bodyText).not.toMatch(/supports healthy aging and joint function/i);
    expect(bodyText).not.toMatch(/joint recovery oil/i);
    expect(bodyText).not.toMatch(/active large dogs/i);

    // Unconfirmed life stage defined ranges
    expect(bodyText).not.toMatch(/0 to 1 year/i);
    expect(bodyText).not.toMatch(/1 to 7 years/i);
    expect(bodyText).not.toMatch(/7\+\s*years/i);

    // Unconfirmed exercise numbers
    expect(bodyText).not.toMatch(/60 to 90 min/i);

    // Unconfirmed clinical screenings & medical advice
    expect(bodyText).not.toMatch(/hip and elbow screening/i);
    expect(bodyText).not.toMatch(/twice-yearly vet visits/i);
    expect(bodyText).not.toMatch(/limping or stiffness that lasts/i);
  });

  it("exports sanitized metadata without unconfirmed dose or vet claims", async () => {
    const params = Promise.resolve({ raca: "labrador-retriever" });
    const meta = await generateMetadata({ params });

    const title =
      typeof meta.title === "string" ? meta.title : JSON.stringify(meta.title);
    const desc = meta.description ?? "";

    expect(title).not.toMatch(/supplement dose/i);
    expect(desc).not.toMatch(/vet-reviewed/i);
    expect(desc).not.toMatch(/health topics/i);
    expect(desc).toBe("To be confirmed.");
  });
});

it("shows the Labrador and matching recommended dogs without placeholder copy", async () => {
  render(
    await BreedGuidePage({
      params: Promise.resolve({ raca: "labrador-retriever" }),
    })
  );
  for (const breed of [
    "Labrador Retriever",
    "Golden Retriever",
    "German Shepherd",
    "Dachshund",
    "French Bulldog",
  ]) {
    const image = screen.getByRole("img", { name: new RegExp(breed, "i") });
    expect(decodeURIComponent(image.getAttribute("src")!)).toContain(
      "/breeds/" + breed.toLowerCase().replaceAll(" ", "-") + ".webp"
    );
  }
  expect(screen.queryByText(/^(Labrador )?Photo$/i)).toBeNull();
  cleanup();
});

it("preserves breed links when a photo fails", async () => {
  render(
    await BreedGuidePage({
      params: Promise.resolve({ raca: "labrador-retriever" }),
    })
  );
  fireEvent.error(screen.getByRole("img", { name: /dachshund/i }));
  expect(screen.queryByRole("img", { name: /dachshund/i })).toBeNull();
  expect(
    screen
      .getByText("Dachshund")
      .parentElement?.parentElement?.querySelector("a")
      ?.getAttribute("href")
  ).toBe("/pet/dogs");
  cleanup();
});
