"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { extraFormats, formatSlug } from "@/lib/catalog/formats";
import { ProductCard } from "@/components/commerce/product-card";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";

export interface DailyRoutineProps {
  products: ProductCardData[];
}

const BASE_TABS = ["All", "Capsules", "Powders", "Tinctures"];
const PANEL_ID = "daily-routine-panel";

// Neutral placeholder from public/renders/ used for products without dedicated pack renders (Glow, Prime)
// to prevent attributing another product's packaging/artwork (such as renew.png or biohack.png).
const NEUTRAL_PLACEHOLDER = "/renders/placeholder.svg";

const ROUTINE_RENDER_OVERRIDES: Record<string, string> = {
  glow: NEUTRAL_PLACEHOLDER,
  prime: NEUTRAL_PLACEHOLDER,
};

export function DailyRoutine({ products }: DailyRoutineProps) {
  const [activeTab, setActiveTab] = useState("All");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const resolvedProducts = products.map((p) => {
    const override = ROUTINE_RENDER_OVERRIDES[p.slug];
    if (override && (!p.images.length || !p.images[0])) {
      return {
        ...p,
        images: [override],
      };
    }
    return p;
  });

  const formatTabs = [
    ...BASE_TABS,
    ...extraFormats(products, (format) =>
      BASE_TABS.some((tab) => tab.toLowerCase() === format.toLowerCase())
    ),
  ];

  // WAI-ARIA tabs: arrows move and select, Home/End jump to the ends.
  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = formatTabs.indexOf(activeTab);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (current + 1) % formatTabs.length;
    else if (e.key === "ArrowLeft")
      next = (current - 1 + formatTabs.length) % formatTabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = formatTabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActiveTab(formatTabs[next]);
    tabRefs.current[next]?.focus();
  };

  const byFormat = (format: string) =>
    format === "All"
      ? resolvedProducts
      : resolvedProducts.filter(
          (p) => p.format.toLowerCase() === format.toLowerCase()
        );
  const filteredProducts = byFormat(activeTab);
  const rail = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [overflow, setOverflow] = useState(true);

  useEffect(() => {
    const el = rail.current!;
    el.scrollLeft = 0;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setOverflow(el.scrollWidth > el.clientWidth + 1)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, filteredProducts.length]);

  function move(direction: number) {
    const el = rail.current!;
    const max = el.scrollWidth - el.clientWidth;
    if (max < 1 || el.children.length < 2) return;
    const step =
      (el.children[1] as HTMLElement).offsetLeft -
      (el.children[0] as HTMLElement).offsetLeft;
    let left = el.scrollLeft + direction * step;
    if (direction > 0 && el.scrollLeft >= max - 1) left = 0;
    if (direction < 0 && el.scrollLeft <= 1) left = max;
    el.scrollTo({ left });
  }

  useEffect(() => {
    if (
      paused ||
      !overflow ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(() => {
      const el = rail.current!;
      const rect = el.getBoundingClientRect();
      if (
        document.hidden ||
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        el.matches(":hover, :focus-within")
      )
        return;
      move(1);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, overflow, activeTab]);

  return (
    <section
      id="daily-routine"
      aria-labelledby="daily-routine-title"
      className="w-full border-b border-border bg-bg text-fg py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-text border border-border">
              THE HUMAN LINE
            </span>
            <h2
              id="daily-routine-title"
              className="mt-4 whitespace-nowrap font-archivo text-[min(5.7vw,3rem)] font-black uppercase tracking-tight text-fg"
            >
              Build your daily routine
            </h2>
          </div>
          {overflow && (
            <div className="flex items-center gap-2 min-[350px]:max-lg:absolute min-[350px]:max-lg:right-0 min-[350px]:max-lg:-top-1.5">
              {[-1, 0, 1].map((direction) => {
                const Icon =
                  direction < 0
                    ? ArrowLeft
                    : direction > 0
                      ? ArrowRight
                      : paused
                        ? Play
                        : Pause;
                return (
                  <button
                    key={direction}
                    type="button"
                    aria-controls={PANEL_ID}
                    aria-label={
                      direction < 0
                        ? "Previous product"
                        : direction > 0
                          ? "Next product"
                          : paused
                            ? "Play product carousel"
                            : "Pause product carousel"
                    }
                    onClick={() => {
                      if (direction) move(direction);
                      setPaused(direction ? true : !paused);
                    }}
                    className={`grid size-11 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-accent ${direction ? "border border-border bg-bg-elevated hover:bg-accent" : "motion-reduce:hidden hover:bg-bg-elevated"}`}
                  >
                    <Icon size={direction ? 20 : 16} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Format tabs */}
        <div
          role="tablist"
          aria-label="Filter products by format"
          onKeyDown={handleTabKeyDown}
          className="mt-5 flex flex-wrap justify-between gap-x-1 border-b border-border sm:justify-start sm:gap-x-8"
        >
          {formatTabs.map((tab, index) => {
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${formatSlug(tab)}`}
                aria-selected={isSelected}
                aria-controls={PANEL_ID}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                className={`flex shrink-0 items-center gap-2 min-h-12 min-w-11 border-b-[3px] text-xs sm:text-sm font-bold transition-colors focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent ${
                  isSelected
                    ? "border-accent text-fg"
                    : "border-transparent text-fg-muted hover:text-fg"
                }`}
              >
                {tab}
                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-xs font-medium tabular-nums text-fg-muted"
                >
                  {byFormat(tab).length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Product carousel */}
        <div
          ref={rail}
          onPointerDown={() => setPaused(true)}
          onFocus={() => setPaused(true)}
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={`tab-${formatSlug(activeTab)}`}
          className="relative mt-6 grid grid-flow-col auto-cols-[88%] gap-4 overflow-x-auto snap-x snap-mandatory motion-safe:scroll-smooth [scrollbar-width:none] sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-3rem)/4)] xl:gap-6 xl:auto-cols-[calc((100%-4.5rem)/4)]"
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              className="h-full snap-start"
            />
          ))}
        </div>

        {/* Quiz callout banner */}
        <div className="mt-16 rounded-card border border-border bg-bg-elevated p-8 sm:p-10 shadow-card flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="font-archivo text-xl sm:text-2xl font-black uppercase text-fg">
              Not sure where to start?
            </h3>
            <p className="mt-2 text-sm sm:text-base text-fg-muted max-w-lg">
              Answer 5 questions and get your routine, plus 10% off.
            </p>
          </div>
          <Link
            href="/human/quiz"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-accent px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
          >
            Take the quiz
          </Link>
        </div>
      </div>
    </section>
  );
}
