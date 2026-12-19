import React from "react";
import Link from "next/link";
import { BannerArt } from "@/components/banner-art";
import Image from "next/image";

export function PawIcon({
  className = "w-5 h-5",
  "aria-hidden": ariaHidden = true,
}: {
  className?: string;
  "aria-hidden"?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="currentColor"
      aria-hidden={ariaHidden}
    >
      <ellipse cx="22" cy="42" rx="9" ry="12" transform="rotate(-25 22 42)" />
      <ellipse cx="39" cy="24" rx="9.5" ry="13" transform="rotate(-8 39 24)" />
      <ellipse cx="61" cy="24" rx="9.5" ry="13" transform="rotate(8 61 24)" />
      <ellipse cx="78" cy="42" rx="9" ry="12" transform="rotate(25 78 42)" />
      <path d="M50 48 C 38 48 28 60 24 70 C 20 80 26 90 36 89 C 42 88 46 85 50 85 C 54 85 58 88 64 89 C 74 90 80 80 76 70 C 72 60 62 48 50 48 Z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section
      aria-label="Collection Hero"
      className="relative overflow-hidden bg-gradient-to-br from-product-amber/25 via-product-coral/15 to-product-mint/20 px-4 pt-4 sm:px-12 md:min-h-[520px] lg:px-16 lg:py-20"
    >
      <Image
        src="/heroes/golden-years-m.webp"
        alt=""
        fill
        sizes="100vw"
        className="lg:hidden object-cover object-top scale-110 blur-2xl opacity-60 [mask-image:linear-gradient(transparent,black_65%)]"
      />
      <BannerArt
        src="/heroes/golden-years-d.webp"
        alt="Golden retriever lying next to a bag of Golden Years soft chews"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-3 lg:gap-10 lg:flex-row lg:items-center">
        <div className="max-w-2xl lg:w-[46%]">
          {/* Semantic Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-2 lg:mb-5">
            <ol className="flex items-center gap-2 text-xs font-semibold text-fg-muted">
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
              <li>
                <Link
                  href="/pet/dogs"
                  className="hover:text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
                >
                  Shop
                </Link>
              </li>
              <li aria-hidden="true" className="opacity-40">
                /
              </li>
              <li className="text-fg" aria-current="page">
                Dogs
              </li>
            </ol>
          </nav>

          <span className="label block text-xs font-extrabold tracking-widest text-accent uppercase">
            NADEON PET
          </span>

          <h1 className="hero mt-1 lg:mt-3 max-lg:text-2xl! max-lg:leading-7! lg:text-7xl font-extrabold uppercase tracking-tight text-fg">
            Shop for dogs
          </h1>

          <p className="lead mt-2 lg:mt-4 max-lg:text-sm! max-lg:leading-5! text-fg/80 max-w-xl">
            NMN soft chews, treats, oils and powder. Dosed by weight,
            vet-reviewed, made in our Clifton, NJ lab.
          </p>

          {/* Species navigation */}
          <nav
            aria-label="Species navigation"
            className="mt-3 lg:mt-8 flex flex-wrap items-center gap-1 sm:gap-3"
          >
            <Link
              href="/pet/dogs"
              aria-current="page"
              className="inline-flex items-center gap-2 rounded-pill bg-fg min-h-11 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-extrabold text-bg shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <PawIcon className="h-4 w-4 sm:h-5 sm:w-5 text-bg" />
              <span>Dogs</span>
            </Link>

            <Link
              href="/pet/cats"
              className="inline-flex items-center gap-2 rounded-pill border border-border bg-bg-elevated min-h-11 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-extrabold text-fg transition-all hover:border-fg/40 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <PawIcon className="h-4 w-4 sm:h-5 sm:w-5 text-fg/50" />
              <span>Cats</span>
            </Link>

            <Link
              href="/pet/horses"
              className="inline-flex items-center gap-2 rounded-pill border border-border bg-bg-elevated min-h-11 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-extrabold text-fg transition-all hover:border-fg/40 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <PawIcon className="h-4 w-4 sm:h-5 sm:w-5 text-fg/50" />
              <span>Horses</span>
            </Link>
          </nav>
        </div>

        <div className="relative aspect-3/4 mx-auto w-full max-w-[clamp(120px,75svh_-_284px,480px)] overflow-hidden lg:hidden">
          <Image
            src="/heroes/golden-years-m.webp"
            alt="Golden retriever lying next to a bag of Golden Years soft chews"
            fill
            sizes="100vw"
            className="object-cover object-bottom [mask-image:linear-gradient(transparent,black_16%),linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] [mask-composite:intersect]"
          />
        </div>
      </div>
    </section>
  );
}
