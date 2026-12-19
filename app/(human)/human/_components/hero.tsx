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
      alt: "Full Charge bottle on a sunlit kitchen counter",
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
      alt: "Woman applying Day Shift serum in morning light",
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
      // shortcut: no 9x16 quiz photo yet, mobile reuses the 16x9 one.
      mobile: "/heroes/quiz-d.webp",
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
        aria-roledescription="slide"
        aria-label={`${current + 1} of ${total}`}
        className="relative flex flex-col bg-bg text-fg lg:block lg:min-h-[600px]"
      >
        <Image
          src={slide.mobile}
          alt=""
          fill
          sizes="100vw"
          className="lg:hidden object-cover object-top scale-110 blur-2xl opacity-60 [mask-image:linear-gradient(transparent,black_65%)]"
        />
        <BannerArt src={slide.desktop} alt="" />
        <div
          className={`relative order-2 mx-auto w-full max-w-[clamp(120px,75svh_-_290px,480px)] lg:hidden ${slide.id === "quiz" ? "aspect-video" : "aspect-3/4"}`}
        >
          <Image
            src={slide.mobile}
            alt={slide.alt}
            fill
            sizes="100vw"
            preload={current === 0}
            className="object-cover object-bottom [mask-image:linear-gradient(transparent,black_16%),linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] [mask-composite:intersect]"
          />
        </div>

        <div className="relative order-1 mx-auto w-full max-w-7xl px-4 pt-4 max-[350px]:pt-2 max-[350px]:pb-0 pb-2 sm:px-8 lg:py-20 lg:px-12">
          <div className="max-w-lg lg:w-[46%]">
            <span className="inline-block rounded-full border border-border bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest max-[350px]:tracking-normal max-[350px]:px-2 text-accent">
              {slide.eyebrow}
            </span>
            {current === 0 ? (
              <h1 className="mt-2 lg:mt-6 font-archivo text-[clamp(1.6rem,7vw,2rem)] font-black uppercase leading-none tracking-tight text-fg lg:text-5xl xl:text-6xl">
                {slide.title}
              </h1>
            ) : (
              <h2 className="mt-2 lg:mt-6 font-archivo text-[clamp(1.6rem,7vw,2rem)] font-black uppercase leading-none tracking-tight text-fg lg:text-5xl xl:text-6xl">
                {slide.title}
              </h2>
            )}
            {slide.body && (
              <p className="mt-2 text-sm leading-5 text-fg-muted lg:mt-5 lg:text-xl lg:leading-relaxed">
                {slide.body}
              </p>
            )}
            <div className="mt-3 flex items-center gap-2 lg:mt-8 lg:flex-wrap lg:gap-4">
              <Link
                href={slide.primary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-accent px-3 py-2 text-xs text-center lg:px-7 lg:py-3 lg:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.primary.label}
              </Link>
              <Link
                href={slide.secondary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-border bg-bg/60 px-3 py-2 text-xs text-center lg:px-6 lg:py-3 lg:text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.secondary.label}
              </Link>
            </div>

            <div className="mt-1 flex items-center gap-1 lg:mt-10 lg:gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated text-fg transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-accent"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated text-fg transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-accent"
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
                        className={`block h-2 rounded-full transition-all ${
                          i === current ? "w-6 bg-fg" : "w-2 bg-fg-muted"
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      {playback}
    </section>
  );
}
