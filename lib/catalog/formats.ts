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

export function canonicalFormat(raw: string, line: ProductLine): string {
  const text = raw.trim();
  const known = FORMAT_LABELS[line].find(([pattern]) => pattern.test(text));
  if (known) return known[1];
  return text.charAt(0).toUpperCase() + text.slice(1);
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
