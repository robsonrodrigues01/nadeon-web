import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

// Robson's decision (2026-12-23): the site never names the city.
// The two legal pages keep the business address until there is another one.
const ALLOWED = ["privacy-content.tsx", "terms-content.tsx"];

it("never names the city in site, product or email copy", () => {
  const files = [
    "app",
    "components",
    "data",
    "emails/journeys",
    "emails/newsletter",
  ]
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true, withFileTypes: true })
    )
    .filter((f) => f.isFile() && /\.(tsx?|json|liquid)$/.test(f.name))
    .filter((f) => !ALLOWED.includes(f.name))
    .map((f) => join(f.parentPath, f.name));

  expect(files.length).toBeGreaterThan(100);
  expect(files.filter((f) => /clifton/i.test(readFileSync(f, "utf8")))).toEqual(
    []
  );
});
