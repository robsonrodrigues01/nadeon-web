"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/components/commerce/product-card/product-card-data";
import { extraFormats, formatSlug } from "@/lib/catalog/formats";
import { RoutineCard } from "./routine-card";

export interface DailyRoutineProps {
  products: ProductCardData[];
  id: string;
  title: string;
  /** "All" first. Without matchesTab they are formats, and new ones get a tab. */
  tabs: string[];
  matchesTab?: (product: ProductCardData, tab: string) => boolean;
  quiz: {
    href: string;
    label: string;
    text: ReactNode;
    photo: string;
    crop: string;
  };
}

export function DailyRoutine({
  products,
  id,
  title,
  tabs: baseTabs,
  matchesTab,
  quiz,
}: DailyRoutineProps) {
  const panelId = `${id}-panel`;
  const [activeTab, setActiveTab] = useState("All");
  const [edges, setEdges] = useState({ start: true, end: false });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rail = useRef<HTMLDivElement>(null);

  const tabs = matchesTab
    ? baseTabs
    : [
        ...baseTabs,
        ...extraFormats(products, (format) => baseTabs.includes(format)),
      ];
  const shown =
    activeTab === "All"
      ? products
      : products.filter((product) =>
          matchesTab
            ? matchesTab(product, activeTab)
            : product.format === activeTab
        );

  function measure() {
    const el = rail.current!;
    const start = el.scrollLeft < 2;
    const end = el.scrollLeft > el.scrollWidth - el.clientWidth - 2;
    setEdges((now) =>
      now.start === start && now.end === end ? now : { start, end }
    );
  }

  useLayoutEffect(() => {
    const el = rail.current!;
    el.scrollLeft = 0;
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab]);

  // WAI-ARIA tabs: arrows move and select, Home/End jump to the ends.
  function handleTabKeyDown(event: ReactKeyboardEvent) {
    const current = tabs.indexOf(activeTab);
    const next = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActiveTab(tabs[next]);
    tabRefs.current[next]?.focus();
  }

  /** Moves by as many whole cards as the rail shows. */
  function move(direction: number) {
    const el = rail.current!;
    const [first, second] = Array.from(el.children) as HTMLElement[];
    const step = second.offsetLeft - first.offsetLeft;
    el.scrollBy({
      left: direction * step * Math.max(1, Math.floor(el.clientWidth / step)),
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid gap-y-5 border-b border-border bg-bg py-16 pl-[5%] text-fg sm:py-20 lg:grid-cols-[clamp(260px,22.5vw,400px)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-8 lg:gap-y-0 lg:py-24"
    >
      <h2
        id={`${id}-title`}
        className="pr-[5vw] font-archivo text-[clamp(1.75rem,0.625rem+2.8vw,3rem)] leading-none font-black tracking-tight text-balance uppercase lg:col-span-full lg:mb-8"
      >
        {title}
      </h2>

      <div
        data-theme="dark"
        className="mr-[5vw] grid grid-cols-[clamp(72px,24vw,180px)_1fr] bg-bg text-fg max-[280px]:grid-cols-1 lg:row-span-2 lg:mr-0 lg:grid-cols-1 lg:grid-rows-[1fr_auto]"
      >
        <div className="relative max-[280px]:hidden">
          <Image
            src={quiz.photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 40vw"
            className={`object-cover ${quiz.crop}`}
          />
        </div>
        <div className="grid justify-items-start gap-1 p-4 sm:p-6 lg:gap-2 lg:pb-7">
          <h3 className="font-archivo text-[1.0625rem] leading-none font-black tracking-tight text-balance uppercase sm:text-[1.375rem] lg:text-[clamp(1.5rem,1.9vw,2.25rem)]">
            Not sure where to start?
          </h3>
          <p className="text-sm text-fg-muted lg:text-base">{quiz.text}</p>
          <Link
            href={quiz.href}
            className="mt-2 inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-center text-[0.8125rem] font-bold tracking-wide text-accent-fg uppercase hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[280px]:px-4"
          >
            {quiz.label}
          </Link>
        </div>
      </div>

      <div className="mr-[5vw] flex min-h-[53px] items-end justify-between gap-4 border-b border-border">
        <div
          role="tablist"
          aria-label={`Filter products by ${matchesTab ? "need" : "format"}`}
          onKeyDown={handleTabKeyDown}
          className="-mb-px flex flex-1 flex-wrap justify-between gap-x-1 sm:justify-start sm:gap-x-7"
        >
          {tabs.map((tab, index) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${formatSlug(tab)}`}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                className={`min-h-12 min-w-11 border-b-[3px] text-left text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-ui sm:text-sm ${
                  selected
                    ? "border-accent text-fg"
                    : "border-transparent text-fg-muted hover:text-fg"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
        {!(edges.start && edges.end) && (
          <div className="hidden gap-2 pb-2 sm:flex">
            {[-1, 1].map((direction) => {
              const Icon = direction < 0 ? ArrowLeft : ArrowRight;
              return (
                <button
                  key={direction}
                  type="button"
                  aria-controls={panelId}
                  aria-label={
                    direction < 0 ? "Previous products" : "Next products"
                  }
                  // aria-disabled keeps keyboard focus on the arrow at the end.
                  aria-disabled={direction < 0 ? edges.start : edges.end}
                  onClick={() => move(direction)}
                  className="grid size-11 place-items-center rounded-full border border-border bg-bg-elevated transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-accent-ui aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-bg-elevated"
                >
                  <Icon size={20} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        ref={rail}
        id={panelId}
        role="tabpanel"
        aria-labelledby={`tab-${formatSlug(activeTab)}`}
        onScroll={measure}
        onFocus={({ target }) => {
          // Browsers only bring the focused link into view, not its whole card.
          if (target.matches(":focus-visible")) {
            target.closest("article")?.scrollIntoView?.({
              block: "nearest",
              inline: "nearest",
            });
          }
        }}
        className="relative grid min-w-0 auto-cols-[68vw] grid-flow-col gap-4 overflow-x-auto pr-[5vw] [scrollbar-width:none] snap-x snap-proximity sm:auto-cols-[38vw] lg:mt-5 lg:auto-cols-[clamp(236px,19.6vw,340px)] lg:gap-5"
      >
        {shown.map((product) => (
          <RoutineCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
