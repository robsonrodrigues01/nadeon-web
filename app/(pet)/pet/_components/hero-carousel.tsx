"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
} from "@/app/(human)/human/_components/home-grid";
import { Claim } from "@/components/commerce/product-card/claim";
import motion from "@/components/hero-motion.module.css";
import { useHeroSwipe } from "@/components/hero-swipe";
import { Motes } from "@/components/motes";
import { KITS_ENABLED } from "@/lib/launch";

// Light slides use the "human" tone: the "pet" one would override the black
// mobile banner (see data-mobile-theme in tokens.css).
const slides = [
  {
    title: "More good years together.",
    body: "Tasty soft chews, treats, oils and drops with NMN, made in small numbered lots in Clifton, New Jersey.*",
    primary: { label: "Shop for dogs", href: "/pet/dogs" },
    secondary: { label: "Find the right formula", href: "/pet/quiz" },
    tone: "dark",
    desktop: {
      src: "/heroes/pet-border-collie-wide.webp",
      width: 1933,
      height: 814,
    },
    mobile: "/heroes/pet-border-collie.webp",
    alt: "Border collie running through a meadow at dusk",
  },
  {
    title: "Easier walks, every day.",
    body: "Glucosamine, MSM and NMN in a soft chew dogs ask for. Pair it with the oil for extra support.*",
    primary: {
      label: "Shop Golden Years",
      href: "/pet/products/golden-years",
    },
    secondary: KITS_ENABLED
      ? { label: "See the joint bundle", href: "/pet/kits" }
      : null,
    tone: "human",
    desktop: { src: "/heroes/golden-years-d.webp", width: 1672, height: 941 },
    mobile: "/heroes/pet-golden-years.webp",
    alt: "Golden retriever beside Golden Years soft chews",
  },
  {
    title: "Never run out of good days.",
    body: "Chews, treats or oils delivered every 30, 60 or 90 days. Skip, pause or cancel anytime.",
    primary: { label: "Build a subscription", href: "/pet/subscribe" },
    secondary: { label: "How it works", href: "#how-it-works" },
    tone: "human",
    desktop: { src: "/heroes/purr-mode-d.webp", width: 1672, height: 941 },
    mobile: "/heroes/pet-purr-mode.webp",
    alt: "Ginger Maine Coon beside a small bottle of Purr Mode drops",
  },
];

export function HeroCarousel() {
  const { current, move, root, touch, playback, paused } = useHeroSwipe(
    slides.length
  );
  const slide = slides[current];
  return (
    <section
      ref={root}
      {...touch}
      data-paused={paused}
      aria-roledescription="carousel"
      aria-label="Hero Carousel"
      className="relative w-full overflow-hidden bg-bg text-fg"
    >
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={`${current + 1} of ${slides.length}: ${slide.title}`}
        data-theme={slide.tone}
        data-mobile-theme="dark"
        className="relative isolate flex flex-col bg-bg text-fg lg:min-h-[42vw] lg:justify-center"
      >
        <div
          className={`${homeGrid} pt-6 text-center lg:py-[3vw] lg:text-left`}
        >
          {/* All slides share one cell, so the longest text sets the height. */}
          <div className="grid lg:w-[44%]">
            {slides.map((item, i) => {
              const Heading = i === 0 ? "h1" : "h2";
              return (
                <div
                  key={item.title}
                  aria-hidden={i !== current}
                  inert={i !== current}
                  className={`col-start-1 row-start-1 self-center ${i === current ? "" : "invisible"}`}
                >
                  <Heading className="max-lg:px-7 text-balance font-archivo text-[clamp(1.75rem,calc(1.25rem+3vw),2.5rem)] font-black uppercase leading-[0.98] tracking-tight lg:text-[calc(1.3rem+2.9vw)]">
                    {item.title}
                  </Heading>
                  <p className="mx-auto mt-3 max-w-[36ch] text-sm leading-relaxed lg:mx-0 lg:mt-[1.2vw] lg:text-[calc(0.8rem+0.5vw)]">
                    <Claim>{item.body}</Claim>
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 lg:mt-[1.6vw] lg:justify-start lg:gap-[1vw]">
                    <Link href={item.primary.href} className={primaryButton}>
                      {item.primary.label}
                    </Link>
                    {item.secondary && (
                      <Link
                        href={item.secondary.href}
                        className={`${outlineButton} bg-bg/50`}
                      >
                        {item.secondary.label}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <picture>
          <source media="(width < 64rem)" srcSet={slide.mobile} />
          <Image
            src={slide.desktop.src}
            alt={slide.alt}
            width={slide.desktop.width}
            height={slide.desktop.height}
            sizes="100vw"
            loading="eager"
            className="mt-3 aspect-[9/10] max-h-[70svh] w-full object-cover object-bottom md:object-[50%_72%] mask-t-from-85% lg:absolute lg:inset-0 lg:-z-10 lg:mt-0 lg:aspect-auto lg:h-full lg:max-h-none lg:object-right lg:mask-none"
          />
        </picture>
        {current === 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 -z-10 aspect-[9/10] max-h-[70svh] lg:inset-0 lg:aspect-auto lg:max-h-none"
          >
            <picture className={`${motion.grass} absolute inset-0`}>
              <source media="(width < 64rem)" srcSet={slide.mobile} />
              <Image
                src={slide.desktop.src}
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-bottom md:object-[50%_72%] lg:object-right"
              />
            </picture>
            <Motes kind="dust" className="inset-0" />
          </div>
        )}

        <div
          className={`${homeGrid} absolute inset-x-0 bottom-1 flex justify-center lg:bottom-[1vw] lg:justify-start`}
        >
          {slides.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onClick={() => move(i - current)}
              aria-label={`Go to slide ${i + 1}: ${item.title}`}
              aria-current={i === current ? "true" : undefined}
              className="flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-accent-ui"
            >
              <span
                aria-hidden="true"
                className={`h-2 rounded-full transition-all ${i === current ? "w-6 bg-fg" : "w-2 bg-fg-muted"}`}
              />
            </button>
          ))}
        </div>
      </div>
      {playback}
    </section>
  );
}
