"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./ticker.module.css";
import Link from "next/link";
import type { Campaign } from "@/lib/contracts/campaign";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { useMarket } from "@/lib/market/context";
import { formatFreeShippingLabel } from "@/lib/market/shipping";
import { CountdownTimer } from "./countdown-timer";
import type { AnnouncementBarProps } from "./types";

const DEFAULT_FALLBACK_COUNTDOWN = "2026-11-30T23:59:59-05:00";

export function AnnouncementBar({
  line = "human",
  campaign: propCampaign,
  campaignConfig,
  forceBlackFriday = false,
  shippingHref,
  subscribeHref,
  quizHref,
  saleHref,
  countdownEnd,
  now,
  className = "",
}: AnnouncementBarProps) {
  const { market } = useMarket();
  const [fetchedCampaign, setFetchedCampaign] = useState<
    Campaign | null | undefined
  >(undefined);

  useEffect(() => {
    if (propCampaign !== undefined || !campaignConfig) {
      return;
    }

    let isMounted = true;
    campaignConfig
      .getActiveCampaign()
      .then((active) => {
        if (isMounted) {
          setFetchedCampaign(active);
        }
      })
      .catch((err) => {
        console.error("[AnnouncementBar] Error loading active campaign:", err);
        if (isMounted) {
          setFetchedCampaign(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [campaignConfig, propCampaign]);

  const resolvedCampaign =
    propCampaign !== undefined ? propCampaign : (fetchedCampaign ?? null);

  const isBlackFriday =
    forceBlackFriday || Boolean(resolvedCampaign && resolvedCampaign.isActive);

  // Default routes according to catalog
  const isHuman = line === "human";
  const defaultShippingHref = "/shipping-returns";
  const defaultSubscribeHref = `/${line}/subscribe`;
  const defaultQuizHref = isHuman ? "/human/quiz" : "/pet/quiz";
  const defaultSaleHref = isHuman ? "/human" : "/pet";

  const targetShippingHref = shippingHref ?? defaultShippingHref;
  const targetSubscribeHref = subscribeHref ?? defaultSubscribeHref;
  const targetQuizHref = quizHref ?? defaultQuizHref;
  const targetSaleHref = saleHref ?? defaultSaleHref;

  if (isBlackFriday) {
    const bannerText =
      resolvedCampaign?.bannerText || "BLACK FRIDAY · UP TO 25% OFF";
    const targetCountdown =
      countdownEnd ??
      resolvedCampaign?.countdownEnd ??
      DEFAULT_FALLBACK_COUNTDOWN;

    const barThemeStyles = isHuman
      ? "bg-bg-elevated text-product-amber border-b border-border"
      : "text-product-amber border-b border-border";

    const customPetInlineStyle = isHuman
      ? undefined
      : { backgroundColor: "var(--accent-fg)" };

    return (
      <aside
        data-theme={isHuman ? "dark" : undefined}
        aria-label="Black Friday Announcement"
        style={customPetInlineStyle}
        className={`w-full min-h-[44px] flex items-center justify-center transition-colors text-[11px] md:text-[13px] font-bold tracking-wider py-2 px-4 ${barThemeStyles} ${className}`}
      >
        <Link
          href={targetSaleHref}
          className="w-full flex flex-wrap items-center justify-center gap-2 md:gap-3.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm py-1"
        >
          <span className="whitespace-nowrap">{bannerText}</span>

          <span
            className="opacity-50 hidden sm:inline select-none"
            aria-hidden="true"
          >
            ·
          </span>

          <span className="hidden md:inline whitespace-nowrap">ENDS IN</span>

          <CountdownTimer
            countdownEnd={targetCountdown}
            line={line}
            now={now}
          />

          <span
            className="opacity-50 hidden sm:inline select-none"
            aria-hidden="true"
          >
            ·
          </span>

          <span className="underline underline-offset-4 whitespace-nowrap">
            Shop the sale →
          </span>
        </Link>
      </aside>
    );
  }

  // Standard Human / Pet Announcement Bar
  const standardThemeStyles = isHuman
    ? "bg-bg-elevated text-product-amber"
    : "bg-product-amber text-accent-fg";

  // Threshold comes from the market (Rule 14); null means no free shipping is advertised.
  const freeShippingText = formatFreeShippingLabel(market, line);
  const quizText = isHuman ? "TAKE THE QUIZ" : "FIND THE RIGHT FORMULA";

  return (
    <aside
      data-theme={isHuman ? "dark" : undefined}
      aria-label="Store Announcement"
      className={`flex items-center w-full text-[11px] md:text-[13px] font-bold tracking-wider ${standardThemeStyles} ${className}`}
    >
      <Ticker
        notices={[
          ...(freeShippingText
            ? [
                {
                  href: targetShippingHref,
                  label: freeShippingText.toUpperCase(),
                },
              ]
            : []),
          { href: targetSubscribeHref, label: "SUBSCRIBE & SAVE 15%" },
          ...(NEWSLETTER_ENABLED
            ? [
                {
                  href: `/${line}#newsletter`,
                  label: "GET 10% OFF YOUR FIRST ORDER",
                },
              ]
            : []),
          { href: targetQuizHref, label: quizText },
          isHuman
            ? { href: "/human/shop", label: "EXPLORE OUR FORMULAS" }
            : {
                href: "/pet/dose-calculator",
                label: "CALCULATE YOUR PET'S DOSE",
              },
          isHuman
            ? { href: "/science", label: "DISCOVER THE SCIENCE" }
            : { href: "/pet/breeds", label: "SHOP BY BREED" },
        ]}
      />
    </aside>
  );
}

function Ticker({
  notices,
}: {
  notices: { href: string; label: React.ReactNode }[];
}) {
  const [paused, setPaused] = useState(false);
  const [copies, setCopies] = useState(1);
  const viewport = React.useRef<HTMLElement>(null);
  const group = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = viewport.current;
    const first = group.current;
    if (!container || !first || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const width = first.offsetWidth;
      if (!width) return;
      container.style.setProperty("--period", width / 36 + "s");
      setCopies(Math.ceil(container.clientWidth / width) + 1);
    });
    observer.observe(container);
    observer.observe(first);
    return () => observer.disconnect();
  }, []);
  const Icon = paused ? Play : Pause;
  return (
    <>
      <nav
        ref={viewport}
        aria-label="Announcement notices"
        className={styles.viewport}
        data-paused={paused}
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? group : null}
            aria-hidden={i > 0 || undefined}
            className={styles.group}
          >
            {notices.map(({ href, label }, index) => (
              <Link
                key={index}
                href={href}
                tabIndex={i ? -1 : undefined}
                prefetch={false}
                className="inline-flex items-center justify-center min-h-11 px-6 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2"
              >
                {label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <button
        type="button"
        aria-label={paused ? "Resume announcements" : "Pause announcements"}
        onClick={() => setPaused(!paused)}
        className="grid size-11 shrink-0 place-items-center motion-reduce:hidden focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </>
  );
}
