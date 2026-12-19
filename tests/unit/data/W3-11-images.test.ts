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
  it("points every product to its real front photo", () => {
    for (const file of fs
      .readdirSync(productsDirectory)
      .filter((name) => name.endsWith(".json"))) {
      for (const product of productsFrom(file)) {
        expect(product.images).toEqual([`/products/${product.slug}.webp`]);
        expect(
          fs.existsSync(path.join(photosDirectory, `${product.slug}.webp`))
        ).toBe(true);
      }
    }
  });
});
