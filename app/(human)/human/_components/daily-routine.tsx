"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { extraFormats, formatSlug } from "@/lib/catalog/formats";
import { ProductCard } from "@/components/commerce/product-card";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";
import { homeGrid } from "./home-grid";

export interface DailyRoutineProps {
  products: ProductCardData[];
  id?: string;
  eyebrow?: string;
  title?: string;
  /** Known tabs, "All" first. New catalog formats get their own tab. */
  tabs?: string[];
  matchesTab?: (format: string, tab: string) => boolean;
  /** Replaces the quiz callout under the carousel. */
  callout?: React.ReactNode;
}

const BASE_TABS = ["All", "Capsules", "Powders", "Tinctures"];
const sameFormat = (format: string, tab: string) =>
  format.toLowerCase() === tab.toLowerCase();

// Neutral placeholder from public/renders/ used for products without dedicated pack renders (Glow, Prime)
// to prevent attributing another product's packaging/artwork (such as renew.png or biohack.png).
const NEUTRAL_PLACEHOLDER = "/renders/placeholder.svg";

const ROUTINE_RENDER_OVERRIDES: Record<string, string> = {
  glow: NEUTRAL_PLACEHOLDER,
  prime: NEUTRAL_PLACEHOLDER,
};

export function DailyRoutine({
  products,
  id = "daily-routine",
  eyebrow = "THE HUMAN LINE",
  title = "Build your daily routine",
  tabs = BASE_TABS,
  matchesTab = sameFormat,
  callout,
}: DailyRoutineProps) {
  const panelId = `${id}-panel`;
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
    ...tabs,
    ...extraFormats(products, (format) =>
      tabs.some((tab) => matchesTab(format, tab))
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
    selectFormat(formatTabs[next]);
    tabRefs.current[next]?.focus();
  };

  const byFormat = (format: string) =>
    format === "All"
      ? resolvedProducts
      : resolvedProducts.filter((p) => matchesTab(p.format, format));
  const filteredProducts = byFormat(activeTab);
  const remainder = useRef(0);
  const [start, setStart] = useState(0);
  const ordered = filteredProducts
    .slice(start)
    .concat(filteredProducts.slice(0, start));
  function selectFormat(tab: string) {
    remainder.current = 0;
    setStart(0);
    setActiveTab(tab);
  }
  const rail = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [overflow, setOverflow] = useState(true);

  useLayoutEffect(() => {
    rail.current!.scrollLeft = remainder.current;
  }, [start, activeTab]);

  useLayoutEffect(() => {
    const el = rail.current!;
    const measure = () => {
      if (el.clientWidth) setOverflow(el.scrollWidth > el.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, filteredProducts.length]);

  function move(direction: number) {
    const el = rail.current!;
    const max = el.scrollWidth - el.clientWidth;
    if (max < 1 || el.children.length < 2) return;
    const positions = Array.from(
      el.children,
      (card) => (card as HTMLElement).offsetLeft
    );
    const left =
      direction > 0
        ? (positions.find(
            (x) => x > el.scrollLeft + 1 && el.scrollLeft < max - 1
          ) ?? 0)
        : (positions.reverse().find((x) => x < el.scrollLeft - 1) ?? max);
    el.scrollTo({
      left,
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  useEffect(() => {
    if (
      paused ||
      !overflow ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const el = rail.current!;
    let previous: number | undefined;
    let pixels = 0;
    let frame: number;
    function advance(now: number) {
      frame = requestAnimationFrame(advance);
      const elapsed = Math.min(64, now - (previous ?? now));
      previous = now;
      if (document.hidden || el.matches(":hover, :focus-within")) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;

      // Carry fractions across frames so speed stays at 20 px/s on high refresh screens.
      pixels += elapsed * 0.02;
      if (pixels < 1) return;
      el.scrollLeft += Math.floor(pixels);
      pixels %= 1;
      // Preserve the offset when resuming after manual navigation.
      const step =
        (el.children[1] as HTMLElement)?.offsetLeft -
        (el.children[0] as HTMLElement)?.offsetLeft;
      const limit = Math.min(step, el.scrollWidth - el.clientWidth);
      if (limit > 0 && el.scrollLeft >= limit) {
        const passed = Math.max(1, Math.floor(el.scrollLeft / step));
        remainder.current = Math.max(0, el.scrollLeft - passed * step);
        setStart((index) => (index + passed) % filteredProducts.length);
      }
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [paused, overflow, activeTab, filteredProducts.length]);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="w-full border-b border-border bg-bg text-fg py-16 sm:py-20 lg:py-24"
    >
      <div className={homeGrid}>
        {/* Section Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            {eyebrow && (
              <span className="inline-block rounded-full bg-bg-elevated px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-text border border-border">
                {eyebrow}
              </span>
            )}
            <h2
              id={`${id}-title`}
              className={`font-archivo text-[clamp(1.125rem,0.625rem+2.8vw,3rem)] font-black uppercase tracking-tight text-fg ${eyebrow ? "mt-4" : ""}`}
            >
              {title}
            </h2>
          </div>
          {overflow && (
            <div
              className={`flex items-center gap-2 ${eyebrow ? "min-[350px]:max-lg:absolute min-[350px]:max-lg:right-0 min-[350px]:max-lg:-top-1.5" : ""}`}
            >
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
                    aria-controls={panelId}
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
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectFormat(tab)}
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
          onFocus={({ target }) => {
            setPaused(true);
            if (target.matches(":focus-visible")) {
              target.closest("article")?.scrollIntoView?.({
                block: "nearest",
                inline: "nearest",
              });
            }
          }}
          id={panelId}
          role="tabpanel"
          aria-labelledby={`tab-${formatSlug(activeTab)}`}
          className="relative mt-6 grid grid-flow-col auto-cols-[72%] gap-4 overflow-x-auto [overflow-anchor:none] [scrollbar-width:none] sm:auto-cols-[calc((100%+1rem)/var(--cards)-1rem)] sm:[--cards:3] lg:[--cards:4] min-[90rem]:[--cards:5] min-[110rem]:[--cards:6] min-[130rem]:[--cards:7] min-[150rem]:[--cards:8] min-[170rem]:[--cards:9] min-[190rem]:[--cards:10] min-[210rem]:[--cards:11] min-[230rem]:[--cards:12] min-[230rem]:auto-cols-[min(19rem,calc((100%+1rem)/var(--cards)-1rem))]"
        >
          {ordered.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              className="h-full [&>div:first-child>div:last-child]:p-3 [&>div:last-child]:m-0 [&>div:last-child]:p-3 [&>div:last-child>div:first-child]:m-0 [&>div:last-child>div:first-child]:pt-0 [&_[aria-live]:empty]:hidden [&_h3]:text-lg [&_h3_a]:inline-flex [&_h3_a]:min-h-11 [&_h3_a]:min-w-11 [&_h3_a]:items-center"
            />
          ))}
        </div>

        {/* Quiz callout banner */}
        {callout ?? (
          <div className="mt-16 rounded-card border border-border bg-bg-elevated p-8 sm:p-10 shadow-card flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div>
              <h3 className="font-archivo text-xl sm:text-2xl font-black uppercase text-fg">
                Not sure where to start?
              </h3>
              <p className="mt-2 text-sm sm:text-base text-fg-muted max-w-lg">
                Answer 5 questions and get your routine
                {NEWSLETTER_ENABLED && ", plus 10% off"}.
              </p>
            </div>
            <Link
              href="/human/quiz"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-accent px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-accent-fg shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent"
            >
              Take the quiz
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
