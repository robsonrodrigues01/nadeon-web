"use client";

import React from "react";
import { useHeroSwipe } from "@/components/hero-swipe";
import Link from "next/link";
import { BannerArt } from "@/components/banner-art";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroAction {
  label: string;
  href: string;
}

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  body?: string;
  primary: HeroAction;
  secondary: HeroAction;
  /** Dark photos get light text, light photos get dark text. */
  tone: "dark" | "human";
  desktop: string;
  mobile: string;
  alt: string;
}

export interface HeroProps {
  /** Day Shift / Night Shift pages only exist once the products are in the catalog. */
  hasDayShift?: boolean;
  hasNightShift?: boolean;
}

function buildSlides(hasDayShift: boolean, hasNightShift: boolean) {
  const slides: HeroSlide[] = [
    {
      id: "biohack",
      eyebrow: "BioHack · NMN 500 mg",
      title: "Feed your cells first.",
      body: "Pure NMN, the direct building block of NAD⁺, tested lot by lot in our Clifton, New Jersey lab.",
      primary: { label: "Shop BioHack", href: "/human/products/biohack" },
      secondary: { label: "Find my formula", href: "/human/quiz" },
      tone: "dark",
      desktop: "/heroes/biohack-d.webp",
      mobile: "/heroes/biohack-m.webp",
      alt: "BioHack jar surrounded by a ring of glowing particles",
    },
    {
      id: "full-charge",
      eyebrow: "Full Charge · NMN 4-in-1",
      title: "Four in one.",
      body: "NMN with TMG, trans-resveratrol and quercetin in one daily capsule.",
      primary: {
        label: "Shop Full Charge",
        href: "/human/products/full-charge",
      },
      secondary: {
        label: "See ingredients",
        href: "/human/products/full-charge#details-section",
      },
      tone: "human",
      desktop: "/heroes/full-charge-d.webp",
      mobile: "/heroes/full-charge-m.webp",
      alt: "Full Charge bottle in warm golden studio lighting",
    },
    {
      id: "day-shift",
      eyebrow: "Day Shift · Morning skin care",
      title: "Skin care for your morning.",
      primary: {
        label: "Shop Day Shift",
        href: hasDayShift ? "/human/products/day-shift" : "/human/shop",
      },
      secondary: {
        label: "Pair with Night Shift",
        href: hasNightShift ? "/human/products/night-shift" : "/human/shop",
      },
      tone: "human",
      desktop: "/heroes/day-shift-d.webp",
      mobile: "/heroes/day-shift-m.webp",
      alt: "Day Shift hydrating gel-cream bottle in warm golden studio lighting",
    },
    {
      id: "quiz",
      eyebrow: "60-second quiz",
      title: "Find your formula.",
      body: "Answer a few questions about your age, goals and routine. Get your formula, plus 10% off your first order.",
      primary: { label: "Take the 60-second quiz", href: "/human/quiz" },
      secondary: { label: "Shop all formulas", href: "/human/shop" },
      tone: "human",
      desktop: "/heroes/quiz-d.webp",
      mobile: "/heroes/quiz-m.webp",
      alt: "BioHack, Powerhouse, Full Charge and Double Shot side by side",
    },
  ];
  return slides;
}

export function Hero({
  hasDayShift = false,
  hasNightShift = false,
}: HeroProps) {
  const slides = buildSlides(hasDayShift, hasNightShift);
  const total = slides.length;
  const { current, move: go, root, touch, playback } = useHeroSwipe(total);
  const slide = slides[current];
  return (
    <section
      ref={root}
      {...touch}
      aria-label="Hero showcase"
      aria-roledescription="carousel"
      className="relative w-full overflow-hidden border-b border-border bg-bg text-fg"
    >
      <div
        data-theme={slide.tone}
        data-mobile-theme="dark"
        aria-roledescription="slide"
        aria-label={`${current + 1} of ${total}`}
        className="relative flex flex-col bg-bg text-fg lg:block lg:min-h-[600px]"
      >
        <BannerArt src={slide.desktop} alt="" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col px-5 pt-6 pb-2 sm:px-8 lg:block lg:px-12 lg:py-20">
          <div className="mx-auto max-w-lg text-center lg:mx-0 lg:w-[46%] lg:text-left">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-fg/85 lg:rounded-full lg:border lg:border-border lg:bg-bg-elevated lg:px-4 lg:py-1.5 lg:text-xs lg:tracking-widest lg:text-accent">
              {slide.eyebrow}
            </span>
            {current === 0 ? (
              <h1 className="mt-2.5 lg:mt-6 font-archivo text-[clamp(1.75rem,8.5vw,2.5rem)] font-black uppercase leading-[0.98] tracking-tight text-fg lg:text-5xl xl:text-6xl">
                {slide.title}
              </h1>
            ) : (
              <h2 className="mt-2.5 lg:mt-6 font-archivo text-[clamp(1.75rem,8.5vw,2.5rem)] font-black uppercase leading-[0.98] tracking-tight text-fg lg:text-5xl xl:text-6xl">
                {slide.title}
              </h2>
            )}
            {slide.body && (
              <p className="mx-auto mt-2.5 max-w-[34ch] text-sm leading-relaxed text-fg-muted lg:mx-0 lg:mt-5 lg:max-w-none lg:text-xl">
                {slide.body}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 lg:mt-8 lg:justify-start lg:gap-4">
              <Link
                href={slide.primary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-accent px-5 py-2.5 text-xs text-center lg:px-7 lg:py-3 lg:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.primary.label}
              </Link>
              <Link
                href={slide.secondary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-bg/50 px-5 py-2.5 text-xs text-center lg:border-2 lg:bg-bg/60 lg:px-6 lg:py-3 lg:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.secondary.label}
              </Link>
            </div>
          </div>

          <div className="relative -mx-5 mt-3 aspect-[9/10.5] max-h-[58svh] w-[calc(100%+2.5rem)] overflow-hidden sm:-mx-8 sm:w-[calc(100%+4rem)] lg:hidden">
            <Image
              src={slide.mobile}
              alt={slide.alt}
              fill
              sizes="100vw"
              preload={current === 0}
              className="object-cover sm:object-contain object-bottom [mask-image:linear-gradient(transparent,black_14%)]"
            />
          </div>

          <div className="relative z-10 -mt-12 flex items-center justify-center gap-1 pb-1 lg:mt-10 lg:w-[46%] lg:justify-start lg:gap-3 lg:pb-0">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-bg/45 text-fg/90 backdrop-blur-xs transition-colors hover:bg-border lg:border-border lg:bg-bg-elevated lg:text-fg focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-bg/45 text-fg/90 backdrop-blur-xs transition-colors hover:bg-border lg:border-border lg:bg-bg-elevated lg:text-fg focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <ol
              className="flex items-center lg:ml-2 lg:gap-1"
              aria-label="Slides"
            >
              {slides.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(i - current)}
                    aria-label={`Go to slide ${i + 1}: ${s.title}`}
                    aria-current={i === current ? "true" : undefined}
                    className="flex h-11 w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-1.5 rounded-full transition-all lg:h-2 ${
                        i === current ? "w-6 bg-fg" : "w-1.5 bg-fg-muted lg:w-2"
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {playback}
    </section>
  );
}
