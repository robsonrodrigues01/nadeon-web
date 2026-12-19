import type { ProductLine } from "@/lib/contracts/catalog";

// The store team types formats by hand ("Powder", "soft-chews"); the site
// groups by one label per line.
const FORMAT_LABELS: Record<ProductLine, ReadonlyArray<[RegExp, string]>> = {
  human: [
    [/capsule/i, "Capsules"],
    [/powder/i, "Powders"],
    [/tincture/i, "Tinctures"],
    [/topical/i, "Topicals"],
  ],
  pet: [
    [/top.?dress/i, "Top-dress"],
    [/chew/i, "Soft chews"],
    [/treat/i, "Treats"],
    [/drop/i, "Drops"],
    [/oil/i, "Oils"],
    [/powder/i, "Powder"],
  ],
};

/**
 * One label per format, whatever the spelling ("SOFT-GELS", "Soft gels").
 * The product type only counts when it names a known format, so "Dietary
 * Supplement" never becomes a filter. "Other" keeps the product findable.
 */
export function canonicalFormat(
  raw: string,
  line: ProductLine,
  productType = ""
): string {
  const known = (text: string) =>
    FORMAT_LABELS[line].find(([pattern]) => pattern.test(text))?.[1];
  const text = raw
    .replace(/[\s_-]+/g, " ")
    .trim()
    .toLowerCase();
  return (
    known(text) ||
    text.charAt(0).toUpperCase() + text.slice(1) ||
    known(productType) ||
    "Other"
  );
}

/** Formats in the catalog that no known filter covers, so a new one gets its own filter. */
export function extraFormats(
  products: ReadonlyArray<{ format: string }>,
  isKnown: (format: string) => boolean
): string[] {
  return [...new Set(products.map((p) => p.format))].filter(
    (format) => format && !isKnown(format)
  );
}

export function formatSlug(format: string): string {
  return format
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
