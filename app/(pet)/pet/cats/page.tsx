import Link from "next/link";
import { BannerArt } from "@/components/banner-art";
import { PawIcon } from "@/app/(pet)/pet/dogs/_components/hero";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Product } from "@/lib/contracts/catalog";
import { KITS_ENABLED } from "@/lib/launch";
import { catalogProvider } from "@/lib/providers";
import { buildBreadcrumbJsonLd, buildMetadata, JsonLd } from "@/lib/seo";
import { cookies } from "next/headers";
import { DEFAULT_MARKET, getMarket } from "@/lib/market/markets";
import { MARKET_COOKIE_NAME } from "@/lib/market/cookies";
import { ProductCard } from "@/components/commerce/product-card/product-card";
import { Button } from "@/components/ui/button";
import { CatFilters, type CatFilterOption } from "./_components/cat-filters";
import { CatKitCard } from "./_components/cat-kit-card";
import {
  savePercent,
  type CatKitView,
  type CatSort,
} from "./_components/cat-query";

// Design copy: the only FAQ in the cat board with an answer. The other four
// questions have no answer text in the design, so they stay out of the page.
const CAT_FAQS: { question: string; answer: string }[] = [
  {
    question: "How do I give drops to my cat?",
    answer:
      "Follow the weight chart on the label and ask your vet before starting.",
  },
];

export const metadata = buildMetadata({
  title: "Shop for cats",
  description: "Small doses for small bodies.",
  pathname: "/pet/cats",
});

type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function distinct<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

export default async function CatsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const format = one(params.format).toLowerCase();
  const sort: CatSort =
    one(params.sort) === "best-selling" ? "best-selling" : "featured";
  // Market from the country selector cookie; prices convert and format per market.
  const marketId = (await cookies()).get(MARKET_COOKIE_NAME)?.value;
  const market = getMarket(marketId) ?? DEFAULT_MARKET;

  const [collection, petProducts, kits] = await Promise.all([
    catalogProvider.getCollection(
      "cats",
      { line: "pet", species: "cat" },
      sort === "best-selling" ? "best-selling" : undefined
    ),
    catalogProvider.getProducts({ line: "pet" }),
    KITS_ENABLED ? catalogProvider.getKits("pet") : [],
  ]);

  if (!collection) {
    notFound();
  }

  const catProducts: Product[] = collection.products;
  const total = catProducts.length;

  // Format options come only from the catalog data, never from fixed labels.
  const formats: CatFilterOption[] = distinct(
    catProducts.map((p) => p.format)
  ).map((label) => ({
    value: label.toLowerCase(),
    label,
    count: catProducts.filter((p) => p.format === label).length,
  }));

  const visibleProducts = catProducts.filter(
    (p) => !format || p.format.toLowerCase() === format
  );

  const bySlug = new Map(petProducts.map((p) => [p.slug, p]));
  const catKits: CatKitView[] = kits.flatMap((kit) => {
    const members = kit.products.map((ref) => ({
      product: bySlug.get(ref.productSlug),
      quantity: ref.quantity,
    }));
    const catMembers = members.flatMap((m) =>
      m.product && m.product.species === "cat"
        ? [{ product: m.product, quantity: m.quantity }]
        : []
    );
    if (catMembers.length === 0 || catMembers.length !== members.length) {
      return [];
    }
    return [
      {
        slug: kit.slug,
        name: kit.name,
        description: kit.description,
        productNames: catMembers.map((m) => m.product.name),
        formats: distinct(catMembers.map((m) => m.product.format)),
        price: kit.price,
        compareAtPrice: kit.compareAtPrice,
        savePercent: savePercent(kit.price, kit.compareAtPrice),
      },
    ];
  });

  // The first kit feeds the "[Kit name] kits" banner; the card grid lists all.
  const featuredKit = catKits[0];

  const breadcrumb = buildBreadcrumbJsonLd([
    { name: "Pet", url: "/pet" },
    { name: "Shop", url: null },
    { name: "Cats", url: "/pet/cats" },
  ]);

  return (
    <main
      className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8"
      id="main-content"
      tabIndex={-1}
    >
      <JsonLd data={{ ...breadcrumb }} id="breadcrumb-jsonld" />

      <header
        data-mobile-theme="dark"
        className="relative -mx-4 -mt-8 mb-8 overflow-hidden bg-bg text-fg sm:-mx-6 lg:mx-0 lg:mt-0 lg:min-h-[480px] lg:rounded-card lg:bg-bg-elevated"
      >
        <BannerArt
          src="/heroes/purr-mode-d.webp"
          alt="Maine coon cat on an armchair beside a bottle of Purr Mode drops"
        />
        <div className="relative flex flex-col items-center gap-1.5 px-5 pt-5 pb-3 text-center sm:p-10 sm:pb-4 lg:max-w-lg lg:items-start lg:py-16 lg:text-left">
          <nav aria-label="Breadcrumb" className="mb-1.5 lg:mb-4">
            <ol className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-fg-muted lg:justify-start">
              <li>
                <Link
                  href="/pet"
                  className="hover:text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                >
                  Pet
                </Link>
              </li>
              <li aria-hidden="true" className="opacity-40">
                /
              </li>
              <li>Shop</li>
              <li aria-hidden="true" className="opacity-40">
                /
              </li>
              <li aria-current="page" className="text-fg">
                Cats
              </li>
            </ol>
          </nav>

          <p className="label text-xs font-extrabold uppercase tracking-widest text-accent">
            Nadeon Pet
          </p>
          <h1 className="title text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-5xl">
            Shop for cats
          </h1>
          <p className="text-sm text-fg-muted sm:text-base">
            Small doses for small bodies.
          </p>

          <nav
            aria-label="Species"
            className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3 lg:mt-6 lg:justify-start"
          >
            <Link
              href="/pet/dogs"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border bg-bg/50 px-4 py-2 text-xs font-extrabold text-fg transition-all hover:border-fg/40 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-6 sm:py-3 sm:text-base lg:bg-bg-elevated"
            >
              <PawIcon className="h-4 w-4 text-fg/60 sm:h-5 sm:w-5" />
              <span>Dogs</span>
            </Link>
            <Link
              href="/pet/cats"
              aria-current="page"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-accent px-4 py-2 text-xs font-extrabold text-accent-fg shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-6 sm:py-3 sm:text-base lg:bg-fg lg:text-bg"
            >
              <PawIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Cats</span>
            </Link>
            <Link
              href="/pet/horses"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border bg-bg/50 px-4 py-2 text-xs font-extrabold text-fg transition-all hover:border-fg/40 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-6 sm:py-3 sm:text-base lg:bg-bg-elevated"
            >
              <PawIcon className="h-4 w-4 text-fg/60 sm:h-5 sm:w-5" />
              <span>Horses</span>
            </Link>
          </nav>
        </div>

        <div className="relative aspect-[9/10.5] max-h-[58svh] w-full overflow-hidden lg:hidden">
          <Image
            src="/heroes/pet-purr-mode.webp"
            alt="Maine coon cat beside a bottle of Purr Mode drops"
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover sm:object-contain object-bottom [mask-image:linear-gradient(transparent,black_14%)]"
          />
        </div>
      </header>

      <CatFilters
        basePath="/pet/cats"
        format={format}
        sort={sort}
        total={total}
        formats={formats}
      />

      <section aria-label="Products" className="mt-8">
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} headingLevel={2} />
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="cat-quiz-banner-title"
        className="mt-12 flex flex-col gap-4 rounded-card border border-border bg-bg-elevated p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 id="cat-quiz-banner-title" className="section-title text-fg">
            Which one for my cat?
          </h2>
          <p className="text-sm text-fg-muted">A few questions. One match.</p>
        </div>
        <Button href="/pet/quiz" variant="primary">
          Take the quiz
        </Button>
      </section>

      {featuredKit && (
        <section
          aria-labelledby="cat-kit-banner-title"
          className="mt-6 flex flex-col gap-4 rounded-card border border-border bg-bg-elevated p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 id="cat-kit-banner-title" className="section-title text-fg">
              {featuredKit.name} kits
            </h2>
            {featuredKit.savePercent !== null &&
              featuredKit.productNames.length === 2 && (
                <p className="text-sm text-fg-muted">
                  Pair two formulas and save {featuredKit.savePercent}%.
                </p>
              )}
          </div>
          <Button href="#cat-kits" variant="primary">
            See kits
          </Button>
        </section>
      )}

      {catKits.length > 0 && (
        <section
          id="cat-kits"
          aria-labelledby="cat-kits-title"
          className="mt-12"
        >
          <p className="label text-xs font-bold uppercase tracking-wider text-accent">
            Kits · Bundle &amp; save
          </p>
          <h2 id="cat-kits-title" className="mb-6 section-title text-fg">
            Cat kits
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catKits.map((kit) => (
              <li key={kit.slug}>
                <CatKitCard kit={kit} market={market} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="cat-science-title" className="mt-12">
        <p className="label text-xs font-bold uppercase tracking-wider text-accent">
          Cat science
        </p>
        <h2 id="cat-science-title" className="mb-6 section-title text-fg">
          Why cats are different
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div
            aria-hidden="true"
            className="aspect-4/3 w-full rounded-card border border-border bg-bg-elevated"
          />
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="title text-xl font-extrabold uppercase tracking-tight text-fg">
                Small bodies, small doses
              </h3>
              <p className="mt-2 text-sm text-fg-muted">
                Cats need precise amounts.
              </p>
            </div>
            <div>
              <h3 className="title text-xl font-extrabold uppercase tracking-tight text-fg">
                Picky eaters
              </h3>
              <p className="mt-2 text-sm text-fg-muted">
                {distinct(catProducts.map((p) => p.format)).join(", ")} that
                mixes into wet food without changing taste.
              </p>
            </div>
            <div>
              <h3 className="title text-xl font-extrabold uppercase tracking-tight text-fg">
                Ask your vet
              </h3>
              <p className="mt-2 text-sm text-fg-muted">
                Especially for cats with a health condition or on medication.
              </p>
            </div>
            <div>
              <Button href="/pet/dose-calculator" variant="secondary">
                Read the guide
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="cat-pet-quiz-title"
        className="mt-12 flex flex-col gap-4 rounded-card border border-border bg-bg-elevated p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="label text-xs font-bold uppercase tracking-wider text-accent">
            Pet quiz
          </p>
          <h2 id="cat-pet-quiz-title" className="section-title text-fg">
            Not sure what your cat needs?
          </h2>
          <p className="text-sm text-fg-muted">
            Answer a few questions about age, weight and what your cat needs.
          </p>
        </div>
        <Button href="/pet/quiz" variant="primary">
          Take the quiz
        </Button>
      </section>

      <section aria-labelledby="cat-faq-title" className="mt-12">
        <p className="label text-xs font-bold uppercase tracking-wider text-accent">
          FAQ
        </p>
        <h2 id="cat-faq-title" className="mb-6 section-title text-fg">
          Cat questions
        </h2>
        <ul className="flex flex-col gap-3">
          {CAT_FAQS.map((item) => (
            <li key={item.question}>
              <details className="rounded-card border border-border bg-bg-elevated p-4">
                <summary className="flex min-h-11 cursor-pointer items-center text-base font-bold text-fg">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm text-fg-muted">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
