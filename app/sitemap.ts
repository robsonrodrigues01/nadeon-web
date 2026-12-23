import type { MetadataRoute } from "next";
import { getShopFormats } from "@/app/(human)/human/shop/[format]/_components/format-config";
import { catalogProvider } from "@/lib/providers";
import { DEFAULT_SITE_URL } from "@/lib/seo";

// Pages that still show "To be confirmed" stay out until their content is real.
const STATIC_PATHS = [
  "",
  "/about",
  "/experts",
  "/faq",
  "/help",
  "/human",
  "/human/build-your-box",
  "/human/quiz",
  "/human/shop",
  "/human/subscribe",
  "/lab-results",
  "/pet",
  "/pet/build-your-box",
  "/pet/cats",
  "/pet/dogs",
  "/pet/dose-calculator",
  "/pet/horses",
  "/pet/quiz",
  "/pet/subscribe",
  "/reviews",
  "/science",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [human, pet] = await Promise.all([
    catalogProvider.getProducts({ line: "human" }),
    catalogProvider.getProducts({ line: "pet" }),
  ]);

  return [
    ...STATIC_PATHS,
    ...getShopFormats(human).map(({ slug }) => `/human/shop/${slug}`),
    ...human.map(({ slug }) => `/human/products/${slug}`),
    ...pet.map(({ slug }) => `/pet/products/${slug}`),
  ].map((path) => ({ url: `${DEFAULT_SITE_URL}${path}` }));
}
