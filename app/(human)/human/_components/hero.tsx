"use client";

import React from "react";
import { useHeroSwipe } from "@/components/hero-swipe";
import Link from "next/link";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import Image from "next/image";

const HERO_ACTION =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-5 py-2.5 text-xs text-center lg:px-[1.4vw] lg:py-[0.85vw] lg:text-[calc(0.625rem+0.3vw)] font-bold uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-accent";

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
  mobile: { src: string; width: number; height: number };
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
      desktop: "/heroes/biohack-water.webp",
      mobile: { src: "/heroes/biohack-m.webp", width: 941, height: 1672 },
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
      desktop: "/heroes/full-charge-kitchen.webp",
      mobile: { src: "/heroes/full-charge-m.webp", width: 900, height: 1600 },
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
      tone: "dark",
      desktop: "/heroes/day-shift-spa.webp",
      mobile: { src: "/heroes/day-shift-m.webp", width: 900, height: 1600 },
      alt: "Day Shift hydrating gel-cream bottle in warm golden studio lighting",
    },
    {
      id: "quiz",
      eyebrow: "60-second quiz",
      title: "Find your formula.",
      body: `Answer a few questions about your age, goals and routine. Get your formula${NEWSLETTER_ENABLED ? ", plus 10% off your first order" : ""}.`,
      primary: { label: "Take the 60-second quiz", href: "/human/quiz" },
      secondary: { label: "Shop all formulas", href: "/human/shop" },
      tone: "human",
      desktop: "/heroes/quiz-olive.webp",
      mobile: { src: "/heroes/quiz-m.webp", width: 900, height: 1613 },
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
        className="relative flex flex-col bg-bg text-fg lg:min-h-[40.9vw] lg:justify-center"
      >
        <Image
          src={slide.desktop}
          fill
          sizes="100vw"
          alt=""
          data-banner-subject=""
          className="hidden object-contain lg:block"
        />
        <div className="absolute inset-0 hidden bg-linear-to-r from-bg/75 via-bg/60 via-35% to-transparent to-46% lg:block" />

        <div className="relative flex flex-col px-5 pt-6 lg:py-5 lg:pr-0 lg:pl-[8%]">
          {/* The longest slide sets the shared row height at each zoom level. */}
          <div className="mx-auto grid w-full max-w-lg text-center lg:mx-0 lg:w-[39%] lg:max-w-none lg:text-left">
            {slides.map((item, i) => {
              const Heading = i === 0 ? "h1" : "h2";
              return (
                <div
                  key={item.id}
                  aria-hidden={i !== current}
                  inert={i !== current}
                  className={`col-start-1 row-start-1 self-center ${i === current ? "" : "invisible"}`}
                >
                  <span className="inline-block mx-10 text-[0.6875rem] lg:mx-0 font-bold uppercase tracking-[0.14em] text-fg/85 lg:rounded-full lg:border lg:border-border lg:bg-bg-elevated lg:px-4 lg:py-1.5 lg:text-[calc(0.5rem+0.32vw)] lg:tracking-widest lg:text-accent-text">
                    {item.eyebrow}
                  </span>
                  <Heading className="mt-2.5 font-archivo text-[clamp(1.75rem,calc(1.25rem+3vw),2.5rem)] font-black uppercase leading-[0.98] tracking-tight text-fg lg:mt-[1.2vw] lg:text-[calc(1.3rem+2.65vw)]">
                    {item.title}
                  </Heading>
                  {item.body && (
                    <p className="mx-auto mt-2.5 max-w-[34ch] text-sm leading-relaxed text-fg-muted lg:mx-0 lg:mt-[1vw] lg:max-w-none lg:text-[calc(0.875rem+0.45vw)] lg:text-fg">
                      {item.body}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 lg:mt-[1.5vw] lg:justify-start lg:gap-[1vw]">
                    <Link
                      href={item.primary.href}
                      className={`${HERO_ACTION} bg-accent text-accent-fg shadow-card transition-transform hover:scale-105`}
                    >
                      {item.primary.label}
                    </Link>
                    <Link
                      href={item.secondary.href}
                      className={`${HERO_ACTION} border border-border bg-bg/50 lg:border-2 lg:bg-bg/60 text-fg transition-colors hover:border-fg`}
                    >
                      {item.secondary.label}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative -mx-5 mt-3 aspect-[4/5] max-h-[58svh] w-[calc(100%+2.5rem)] overflow-hidden [mask-image:linear-gradient(transparent,black_8%)] lg:hidden">
            {/* All mobile products start below the upper third of the portrait. */}
            <div className="absolute inset-x-0 bottom-0 h-[143%]">
              <Image
                src={slide.mobile.src}
                width={slide.mobile.width}
                height={slide.mobile.height}
                alt={slide.alt}
                sizes="100vw"
                preload={current === 0}
                className="h-full w-full object-contain object-bottom"
              />
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-1 pb-1 lg:mt-[1.2vw] lg:w-[39%] lg:justify-start lg:gap-3 lg:pb-0">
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
