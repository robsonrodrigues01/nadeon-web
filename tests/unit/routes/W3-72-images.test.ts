import { describe, expect, it } from "vitest";
import fs from "node:fs";

const source = (file: string) => fs.readFileSync(file, "utf8");

describe("W3-72 responsive image loading", () => {
  it("sizes kit images for the 1, 2, and 4 column grid without eager loading", () => {
    const browser = source(
      "app/(human)/human/kits/_components/kits-browser.tsx"
    );

    expect(browser).toContain(
      'sizes="(min-width: 64rem) calc((min(100vw, 1200px) - 168px) / 4), (min-width: 48rem) calc((min(100vw, 1200px) - 88px) / 2), (min-width: 40rem) calc((100vw - 56px) / 2), calc(100vw - 32px)"'
    );
    expect(browser).not.toContain('loading="eager"');
    expect(browser).not.toContain("preload");
  });
});
