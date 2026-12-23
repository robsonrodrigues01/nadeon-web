// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import EntrancePage, { metadata } from "@/app/(shared)/page";

describe("W2-01 Route: Entrada (Entrance Page `/`)", () => {
  beforeEach(() => {
    // Clear cookies before each test
    if (typeof document !== "undefined") {
      document.cookie =
        "nadeon_theme=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "theme=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("exports valid SEO metadata with canonical path `/`", () => {
    expect(metadata).toBeDefined();
    expect(metadata.title).toMatch(/Nadeon Labs/i);
    expect(metadata.description).toBeDefined();
    expect(metadata.alternates?.canonical).toBe("https://www.nadeonlabs.com/");
  });

  it.each(["mobile", "desktop"])("loads only the %s video", async (mode) => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduced-motion") || mode === "mobile",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const { container } = render(await EntrancePage());
    const video = container.querySelector("video");
    const base =
      mode === "mobile" ? "/videos/entrance-mobile" : "/videos/entrance";
    expect(video?.getAttribute("src")).toBe(base + ".mp4");
    expect(video?.getAttribute("poster")).toBe(base + ".jpg");
  });

  it("separates the two choices with the decorative gold mark", () => {
    const { container } = render(<EntrancePage />);
    expect(
      container.querySelector(
        'main > section + [aria-hidden="true"] [data-brand-mark="gold"]'
      )
    ).toBeTruthy();
  });

  it("shares one silent looping video across both choices", async () => {
    const { container } = render(await EntrancePage());
    const videos = container.querySelectorAll("main > video");
    expect(videos).toHaveLength(1);
    expect(videos[0]).toMatchObject({
      muted: true,
      loop: true,
      playsInline: true,
    });
  });

  it("keeps the entrance free of header and disclaimer bars", () => {
    render(<EntrancePage />);
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.queryByText(/Food and Drug Administration/i)).toBeNull();
  });

  it("renders the Human section with heading, tag, description and no jars", async () => {
    const pageJsx = await EntrancePage();
    render(pageJsx);

    // Headings and tags
    expect(screen.getByText("FOR YOU")).toBeDefined();
    const humanHeading = screen.getByRole("heading", {
      level: 1,
      name: "Human",
    });
    expect(humanHeading).toBeDefined();

    expect(screen.getByText(/NMN and NAD/i)).toBeDefined();

    expect(screen.queryByText(/^(BioHack|Full Charge|Renew)$/)).toBeNull();
  });

  it("renders the Pet section with heading, tag, description and no jars", async () => {
    const pageJsx = await EntrancePage();
    render(pageJsx);

    // Headings and tags
    expect(screen.getByText("FOR YOUR PETS")).toBeDefined();
    const petHeading = screen.getByRole("heading", { level: 2, name: "Pet" });
    expect(petHeading).toBeDefined();

    expect(
      screen.getByText(
        /NMN soft chews, oils and drops for dogs, cats and horses\./i
      )
    ).toBeDefined();

    expect(
      screen.queryByText(/^(More Good Time|Golden Years|Still Sharp)$/)
    ).toBeNull();
  });

  it("renders semantic navigation links for Shop Human and Shop Pet with min 44px touch targets", async () => {
    const pageJsx = await EntrancePage();
    render(pageJsx);

    // Semantic HTML navigation element <a> (Rule 5)
    const shopHumanLink = screen.getByRole("link", { name: /shop human/i });
    expect(shopHumanLink).toBeDefined();
    expect(shopHumanLink.getAttribute("href")).toBe("/human");
    expect(shopHumanLink.className).toContain("min-h-[44px]");
    expect(shopHumanLink.className).toContain("min-w-[44px]");

    const shopPetLink = screen.getByRole("link", { name: /shop pet/i });
    expect(shopPetLink).toBeDefined();
    expect(shopPetLink.getAttribute("href")).toBe("/pet");
    expect(shopPetLink.className).toContain("min-h-[44px]");
    expect(shopPetLink.className).toContain("min-w-[44px]");
  });

  it("sets line cookies when Shop Human is clicked", async () => {
    const pageJsx = await EntrancePage();
    render(pageJsx);

    const shopHumanLink = screen.getByRole("link", { name: /shop human/i });
    fireEvent(
      shopHumanLink,
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );

    expect(document.cookie).toContain("nadeon_theme=human");
    expect(document.cookie).toContain("theme=human");
  });

  it("sets line cookies when Shop Pet is clicked", async () => {
    const pageJsx = await EntrancePage();
    render(pageJsx);

    const shopPetLink = screen.getByRole("link", { name: /shop pet/i });
    fireEvent(
      shopPetLink,
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );

    expect(document.cookie).toContain("nadeon_theme=pet");
    expect(document.cookie).toContain("theme=pet");
  });

  it("includes Organization JSON-LD script for SEO", async () => {
    const pageJsx = await EntrancePage();
    const { container } = render(pageJsx);

    const script = container.querySelector(
      'script[type="application/ld+json"]'
    );
    expect(script).not.toBeNull();
    const json = JSON.parse(script!.textContent || "{}");
    expect(json["@type"]).toBe("Organization");
    expect(json.name).toBe("Nadeon Labs");
  });
});
