import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const productsDirectory = path.resolve(process.cwd(), "data/products");
const photosDirectory = path.resolve(process.cwd(), "public/products");

function productsFrom(file: string) {
  const data = JSON.parse(
    fs.readFileSync(path.join(productsDirectory, file), "utf8")
  );
  return Array.isArray(data) ? data : data.products;
}

describe("W3-11 product images", () => {
  it("gives every product its catalog photo first, then the 7 gallery photos", () => {
    for (const file of fs
      .readdirSync(productsDirectory)
      .filter((name) => name.endsWith(".json"))) {
      for (const product of productsFrom(file)) {
        const files = [
          `${product.slug}.webp`,
          ...[1, 2, 3, 4, 5, 6, 7].map((n) => `${product.slug}-${n}.webp`),
        ];
        expect(product.images).toEqual(files.map((f) => `/products/${f}`));
        expect(product.imageAlts).toHaveLength(files.length);
        for (const f of files)
          expect(fs.existsSync(path.join(photosDirectory, f))).toBe(true);
      }
    }
  });
});
