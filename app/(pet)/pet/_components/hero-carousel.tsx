"use client";

import Image from "next/image";
import React from "react";
import { useHeroSwipe } from "@/components/hero-swipe";
import Link from "next/link";
import { ShieldCheck, Award } from "lucide-react";
import { Claim } from "@/components/commerce/product-card/claim";
import { KITS_ENABLED } from "@/lib/launch";

function Banner({ src, alt }: { src: string; alt: string }) {
  return (
    <picture className="relative block mt-3 aspect-[9/10.5] w-full overflow-hidden [mask-image:linear-gradient(transparent,black_14%,black_85%,transparent)] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[55%] lg:mt-0 lg:aspect-auto lg:[mask-image:linear-gradient(to_right,transparent,black_17%)]">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        loading="eager"
        className="object-cover object-bottom lg:object-[center_91%]"
      />
    </picture>
  );
}

export function HeroCarousel() {
  const { current: activeSlide, move, root, touch, playback } = useHeroSwipe(3);
  return (
    <section
      ref={root}
      {...touch}
      className="relative w-full overflow-hidden bg-bg text-fg border-b border-border"
      data-theme="dark"
      data-mobile-theme="dark"
      aria-roledescription="carousel"
      aria-label="Hero Carousel"
    >
      {/* Slide 1 */}
      {activeSlide === 0 && (
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="1 of 3: More good years together"
          className="relative pt-6 lg:min-h-[max(600px,55vw)] lg:py-20"
        >
          <div className="relative z-10 mx-auto max-w-7xl px-5 text-center sm:px-8 lg:px-12 lg:text-left lg:[&>*]:max-w-[46%]">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-fg/85">
              NMN FOR DOGS · CATS · HORSES
            </span>
            <h1 className="mt-2.5 lg:mt-6 font-archivo text-3xl max-[350px]:text-2xl sm:text-5xl lg:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-fg">
              More good years together.
            </h1>
            <p className="mx-auto max-w-[36ch] lg:mx-0 mt-2 lg:mt-5 text-sm lg:text-xl text-fg-muted leading-relaxed">
              <Claim>
                Tasty soft chews, treats, oils and drops with NMN, made in small
                numbered lots in Clifton, New Jersey.*
              </Claim>
            </p>
            <div className="mt-3 lg:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-2 lg:gap-4">
              <Link
                href="/pet/dogs"
                className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-8 lg:py-3.5 inline-flex items-center justify-center rounded-none bg-accent text-accent-fg shadow-card hover:brightness-105 active:scale-[0.98] transition-transform"
              >
                Shop for dogs
              </Link>
              <Link
                href="/pet/quiz"
                className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-6 lg:py-3 inline-flex items-center justify-center rounded-none bg-bg/50 border border-border text-fg hover:border-accent hover:text-accent active:scale-[0.98] transition-colors"
              >
                Find the right formula
              </Link>
            </div>
            <div className="mt-3 lg:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-1 max-[350px]:[&>div]:gap-0.5 lg:gap-6 text-xs text-fg-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="w-4 h-4 text-accent"
                  aria-hidden="true"
                />
                <span>Third-party tested</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>Vet-reviewed formulas</span>
              </div>
            </div>
          </div>

          <Banner
            src="/heroes/pet-border-collie.webp"
            alt="Border collie running through a meadow at dusk"
          />
        </div>
      )}

      {/* Slide 2 */}
      {activeSlide === 1 && (
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="2 of 3: Easier walks, every day"
          className="relative pt-6 lg:min-h-[max(600px,55vw)] lg:py-20"
        >
          <div className="relative z-10 mx-auto max-w-7xl px-5 text-center sm:px-8 lg:px-12 lg:text-left lg:[&>*]:max-w-[46%]">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-fg/85">
              GOLDEN YEARS · JOINTS
            </span>
            <h2 className="mt-2.5 lg:mt-6 font-archivo text-3xl max-[350px]:text-2xl sm:text-5xl lg:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-fg">
              Easier walks, every day.
            </h2>
            <p className="mx-auto max-w-[36ch] lg:mx-0 mt-2 lg:mt-5 text-sm lg:text-xl text-fg-muted leading-relaxed">
              <Claim>
                Glucosamine, MSM and NMN in a soft chew dogs ask for. Pair it
                with the oil for extra support.*
              </Claim>
            </p>
            <div className="mt-3 lg:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-2 lg:gap-4">
              <Link
                href="/pet/dogs"
                className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-8 lg:py-3.5 inline-flex items-center justify-center rounded-none bg-accent text-accent-fg shadow-card hover:brightness-105 active:scale-[0.98] transition-transform"
              >
                Shop Golden Years
              </Link>
              {KITS_ENABLED && (
                <Link
                  href="/pet/kits"
                  className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-6 lg:py-3 inline-flex items-center justify-center rounded-none bg-bg/50 border border-border text-fg hover:border-accent hover:text-accent active:scale-[0.98] transition-colors"
                >
                  See the joint bundle
                </Link>
              )}
            </div>
          </div>

          <Banner
            src="/heroes/pet-golden-years.webp"
            alt="Golden retriever beside Golden Years soft chews"
          />
        </div>
      )}

      {/* Slide 3 */}
      {activeSlide === 2 && (
        <div
          role="group"
          aria-roledescription="slide"
          aria-label="3 of 3: Never run out of good days"
          className="relative pt-6 lg:min-h-[max(600px,55vw)] lg:py-20"
        >
          <div className="relative z-10 mx-auto max-w-7xl px-5 text-center sm:px-8 lg:px-12 lg:text-left lg:[&>*]:max-w-[46%]">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-fg/85">
              SUBSCRIBE & SAVE 15%
            </span>
            <h2 className="mt-2.5 lg:mt-6 font-archivo text-3xl max-[350px]:text-2xl sm:text-5xl lg:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-fg">
              Never run out of good days.
            </h2>
            <p className="mx-auto max-w-[36ch] lg:mx-0 mt-2 lg:mt-5 text-sm lg:text-xl text-fg-muted leading-relaxed">
              Chews, treats or oils delivered every 30, 60 or 90 days. Skip,
              pause or cancel anytime.
            </p>
            <div className="mt-3 lg:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-2 lg:gap-4">
              <Link
                href="/pet/subscribe"
                className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-8 lg:py-3.5 inline-flex items-center justify-center rounded-none bg-accent text-accent-fg shadow-card hover:brightness-105 active:scale-[0.98] transition-transform"
              >
                Build a subscription
              </Link>
              <Link
                href="#how-it-works"
                className="min-h-11 px-3 uppercase font-bold py-2 text-xs lg:text-base lg:px-6 lg:py-3 inline-flex items-center justify-center rounded-none bg-bg/50 border border-border text-fg hover:border-accent hover:text-accent active:scale-[0.98] transition-colors"
              >
                How it works
              </Link>
            </div>
          </div>

          <Banner
            src="/heroes/pet-purr-mode.webp"
            alt="Ginger Maine Coon beside a small bottle of Purr Mode drops"
          />
        </div>
      )}

      {/* Carousel controls */}
      <div className="relative z-10 mx-auto -mt-12 flex max-w-7xl justify-center pb-1 lg:-mt-20 lg:justify-start lg:px-12 lg:pb-9">
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => move(idx - activeSlide)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={activeSlide === idx ? "true" : undefined}
              className="flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span
                className={`h-1.5 rounded-none transition-all ${
                  activeSlide === idx ? "w-6 bg-fg" : "w-1.5 bg-fg-muted"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      {playback}
    </section>
  );
}
