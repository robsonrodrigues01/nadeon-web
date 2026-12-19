import { extraFormats, formatSlug } from "@/lib/catalog/formats";

// Formatos da página Shop by format (catálogo 5.2). O valor de `catalogFormat`
// é o mesmo campo `format` dos produtos no CatalogProvider.
export interface ShopFormat {
  slug: string;
  label: string;
  catalogFormat: string;
  faqTitle: string;
}

export const SHOP_FORMATS: readonly ShopFormat[] = [
  {
    slug: "capsules",
    label: "Capsules",
    catalogFormat: "Capsules",
    faqTitle: "Capsule questions",
  },
  {
    slug: "powders",
    label: "Powders",
    catalogFormat: "Powders",
    faqTitle: "Powder questions",
  },
  {
    slug: "tinctures",
    label: "Tinctures",
    catalogFormat: "Tinctures",
    faqTitle: "Tincture questions",
  },
];

/** Known formats plus any new one that shows up in the catalog. */
export function getShopFormats(
  products: ReadonlyArray<{ format: string }>
): ShopFormat[] {
  const extras = extraFormats(products, (format) =>
    SHOP_FORMATS.some(
      (f) => f.catalogFormat.toLowerCase() === format.toLowerCase()
    )
  );
  return [
    ...SHOP_FORMATS,
    ...extras.map((format) => ({
      slug: formatSlug(format),
      label: format,
      catalogFormat: format,
      faqTitle: `${format} questions`,
    })),
  ];
}
