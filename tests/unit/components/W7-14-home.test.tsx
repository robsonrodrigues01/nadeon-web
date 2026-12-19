// @vitest-environment jsdom
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Footer } from "@/components/layout/footer";
import { Logo } from "@/components/layout/header/logo";

it.each(["human", "pet"] as const)(
  "both %s wordmarks target the top of their home",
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
