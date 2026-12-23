import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getAllProducts } from "@/data/products";
import { DEFAULT_SITE_URL } from "@/lib/seo";
import { routes } from "../../../scripts/check-routes.mjs";

describe("sitemap and robots", () => {
  it("lists every product once and only routes that exist", async () => {
    const paths = (await sitemap()).map(
      ({ url }) => url.slice(DEFAULT_SITE_URL.length) || "/"
    );
    expect(new Set(paths).size).toBe(paths.length);
    for (const { line, slug } of getAllProducts())
      expect(paths).toContain(`/${line}/products/${slug}`);

    const known = routes.map(
      (route: string) =>
        new RegExp(`^${route.replace(/\[[^\]]+\]/g, "[^/]+")}$`)
    );
    expect(
      paths.filter((path) => !known.some((r: RegExp) => r.test(path)))
    ).toEqual([]);
  });

  it("keeps hidden and private pages out", async () => {
    const urls = (await sitemap()).map(({ url }) => url).join("\n");
    expect(urls).not.toMatch(
      /\/(kits|gift-card|account|cart|search|track|offers|ingredients)\b/
    );
    expect(robots()).toMatchObject({
      rules: { disallow: ["/account", "/cart", "/api", "/search"] },
      sitemap: `${DEFAULT_SITE_URL}/sitemap.xml`,
    });
  });
});
