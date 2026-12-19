// @vitest-environment jsdom
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/header/logo";

it.each(["human", "pet"] as const)(
  "both %s logos target the top of their home",
  (line) => {
    for (const html of [
      renderToString(<Logo variant={line} />),
      renderToString(<Footer line={line} />),
    ]) {
      const page = new DOMParser().parseFromString(html, "text/html");
      const label = line === "pet" ? "Pet" : "Human";
      expect(
        page
          .querySelector(`a[aria-label="Nadeon Labs ${label} Home"]`)
          ?.getAttribute("href")
      ).toBe(`/${line}#top`);
    }
  }
);

it.each(["human", "pet"] as const)(
  "shows only the gold symbol in the %s footer home link",
  (line) => {
    const page = new DOMParser().parseFromString(
      renderToString(<Footer line={line} />),
      "text/html"
    );
    const link = page.querySelector(`a[href="/${line}#top"]`);
    expect(link?.textContent).toBe("");
    expect(link?.querySelector('[data-brand-mark="gold"]')).toBeTruthy();
  }
);
