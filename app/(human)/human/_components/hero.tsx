"use client";

import React, { useState } from "react";
import Link from "next/link";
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
  const [current, setCurrent] = useState(0);
  const total = slides.length;
  const slide = slides[current];

  const go = (delta: number) =>
    setCurrent((prev) => (prev + delta + total) % total);

  return (
    <section
      aria-label="Hero showcase"
      aria-roledescription="carousel"
      className="relative w-full overflow-hidden border-b border-border bg-bg text-fg"
    >
      <div
        data-theme={slide.tone}
        aria-roledescription="slide"
        aria-label={`${current + 1} of ${total}`}
        className="relative flex flex-col bg-bg text-fg md:block md:min-h-[600px]"
      >
        {/* Mobile: text on top, photo below. Desktop: photo fills the slide. */}
        <div className="relative order-2 aspect-9/16 max-h-[560px] w-full md:absolute md:inset-0 md:aspect-auto md:max-h-none">
          <Image
            src={slide.mobile}
            alt={slide.alt}
            fill
            sizes="100vw"
            preload={current === 0}
            className="object-cover md:hidden"
          />
          <Image
            src={slide.desktop}
            alt=""
            fill
            sizes="100vw"
            preload={current === 0}
            className="hidden object-cover md:block"
          />
        </div>

        <div className="relative order-1 mx-auto w-full max-w-7xl px-5 pt-10 pb-8 sm:px-8 md:py-24 lg:px-12">
          <div className="max-w-lg">
            <span className="inline-block rounded-full border border-border bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              {slide.eyebrow}
            </span>
            {current === 0 ? (
              <h1 className="mt-6 font-archivo text-4xl font-black uppercase leading-none tracking-tight text-fg sm:text-5xl lg:text-6xl">
                {slide.title}
              </h1>
            ) : (
              <h2 className="mt-6 font-archivo text-4xl font-black uppercase leading-none tracking-tight text-fg sm:text-5xl lg:text-6xl">
                {slide.title}
              </h2>
            )}
            {slide.body && (
              <p className="mt-5 text-lg leading-relaxed text-fg-muted sm:text-xl">
                {slide.body}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={slide.primary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-accent px-7 py-3 text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.primary.label}
              </Link>
              <Link
                href={slide.secondary.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-border bg-bg/60 px-6 py-3 text-sm font-bold uppercase tracking-wider text-fg transition-colors hover:border-fg focus-visible:outline-2 focus-visible:outline-accent"
              >
                {slide.secondary.label}
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3">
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
              <ol className="ml-2 flex items-center gap-1" aria-label="Slides">
                {slides.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setCurrent(i)}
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
    </section>
  );
}
