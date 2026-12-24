// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import { labsProvider } from "@/lib/providers";
import type { LabLot } from "@/lib/contracts/labs";
import AboutPage, { generateMetadata } from "@/app/(shared)/about/page";

// A newsletter sai desligada (lib/launch.ts); estes testes cobrem o código com ela ligada.
vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));

async function renderAbout() {
  render(await AboutPage());
  return document.body;
}

afterEach(() => cleanup());

describe("W2-25 /about metadata", () => {
  it("builds title and canonical path from lib/seo", async () => {
    const meta = await generateMetadata();
    expect(meta.title).toContain("About");
    expect(meta.title).toContain("Nadeon");
    expect(String(meta.alternates?.canonical)).toMatch(/\/about$/);
  });
});

describe("W2-25 /about content", () => {
  it("renders the design hero heading", async () => {
    await renderAbout();
    expect(
      screen.getByRole("heading", { level: 1, name: "Small lots. Big care." })
    ).toBeTruthy();
  });

  it("renders the section headings", async () => {
    await renderAbout();
    for (const name of [
      "Made by people who read labels",
      "From raw material to jar",
      "For people and pets",
      "Make NAD+ support simple, honest and easy to verify.",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
  });

  it("shows the pet notice and the FDA disclaimer", async () => {
    await renderAbout();
    expect(
      screen.getByText(
        "For animal use only. Equine products: not for horses intended for food."
      )
    ).toBeTruthy();
    expect(
      screen.getAllByText(/These statements have not been evaluated/).length
    ).toBeGreaterThan(0);
  });

  it("keeps the 60-day guarantee where the home page links to", async () => {
    await renderAbout();
    expect(document.getElementById("about-why")?.textContent).toContain(
      "60-day guarantee"
    );
  });

  it("promises lab reports only once a real one is published", async () => {
    const listLots = vi.spyOn(labsProvider, "listLots").mockResolvedValue([]);
    await renderAbout();
    const main = () => document.querySelector("main")!.textContent ?? "";
    expect(main()).toContain("First lot reports publishing soon");
    expect(main()).not.toMatch(/99%|goes online/);
    cleanup();

    listLots.mockResolvedValue([
      { status: "passed", coaUrl: "https://example.com/coa.pdf" } as LabLot,
    ]);
    await renderAbout();
    expect(main()).toContain("the lab report goes online for that lot");
    listLots.mockRestore();
  });

  it("does not render placeholders or the city", async () => {
    const body = await renderAbout();
    expect(body.textContent).not.toMatch(/\[X\]|\$XX|\(example\)|Clifton/);
  });

  it("does not hard-code a dollar price in the route content", async () => {
    await renderAbout();
    // Barra de anúncio e rodapé são componentes compartilhados; checamos só o conteúdo desta rota.
    const main = document.querySelector("main")!;
    expect(main.textContent).not.toMatch(/\$\d/);
  });
});

describe("W2-25 /about buttons and fields (catalog 5.7)", () => {
  const main = () => document.querySelector("main") as HTMLElement;

  const links: Array<[string, string]> = [
    ["Shop the human line", "/human/shop"],
    ["Shop for pets", "/pet"],
    ["See our lab results", "/lab-results"],
    ["Visit Nadeon Human", "/human"],
    ["Visit Nadeon Pet", "/pet"],
  ];

  for (const [name, href] of links) {
    it(`"${name}" is a link (<a>) to ${href}`, async () => {
      await renderAbout();
      const link = within(main()).getByRole("link", { name });
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe(href);
    });
  }

  it("newsletter field is a labelled input", async () => {
    await renderAbout();
    const inputs = screen.getAllByLabelText(/email address/i);
    expect(inputs.length).toBeGreaterThan(0);
    for (const input of inputs) expect(input.tagName).toBe("INPUT");
  });
});
