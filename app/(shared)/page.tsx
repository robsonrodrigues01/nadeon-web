import React from "react";
import { EntranceVideo } from "./_components/entrance-video";
import Link from "next/link";
import { buildMetadata, buildOrganizationJsonLd, JsonLd } from "@/lib/seo";
import { Claim } from "@/components/commerce/product-card/claim";
import { LineChoiceButton } from "./_components/line-choice-button";
import { BrandMark } from "@/components/brand/brand-mark";

export const metadata = buildMetadata({
  title: "Nadeon Labs | Cellular Longevity for Humans and Pets",
  description:
    "Targeted cellular longevity formulas for humans and companion animals. High-purity NMN and NAD+ supplements backed by third-party testing.",
  pathname: "/",
});

export default function EntrancePage() {
  const organizationJsonLd = buildOrganizationJsonLd();

  return (
    <>
      <JsonLd data={organizationJsonLd as unknown as Record<string, unknown>} />
      <main
        className="relative w-full min-h-screen overflow-hidden flex flex-col lg:flex-row bg-fg text-white font-sans"
        id="main-content"
        tabIndex={-1}
      >
        <EntranceVideo />
        {/* Floating Top Center Brand Badge */}
        <header
          role="banner"
          className="absolute left-1/2 top-6 lg:top-[34px] -translate-x-1/2 z-20 bg-[rgba(22,16,12,0.92)] border border-[rgb(217,164,67)] rounded-full px-3.5 py-2 lg:px-[22px] lg:py-3 shadow-lg pointer-events-auto"
        >
          <nav aria-label="Home" className="flex">
            <Link
              href="/"
              aria-label="Nadeon Labs Homepage"
              className="flex items-center gap-1.5 lg:gap-2.25 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(217,164,67)] rounded-full"
            >
              <BrandMark className="size-[22px] lg:size-[30px]" />
              <span className="font-archivo font-extrabold [font-stretch:125%] text-[13px] lg:text-[18px] leading-none whitespace-nowrap bg-gradient-gold bg-clip-text text-transparent">
                Nadeon <span className="font-normal">Labs</span>
              </span>
            </Link>
          </nav>
        </header>

        {/* Human Side (Left / Top on mobile) */}
        <section
          aria-labelledby="human-section-title"
          className="relative w-full lg:w-1/2 min-h-[max(422px,50svh)] lg:h-auto lg:min-h-screen p-[22px] pt-20 lg:p-16 flex flex-col justify-center gap-3 lg:gap-[22px] overflow-hidden"
        >
          {/* Category Tag */}
          <p className="relative text-[11px] lg:text-[13px] font-bold tracking-[0.14em] uppercase">
            FOR YOU
          </p>

          {/* Heading */}
          <h1
            id="human-section-title"
            className="relative font-archivo font-extrabold text-[56px] lg:text-[clamp(84px,8.5vw,128px)] leading-[0.95] tracking-[-0.01em] text-white"
          >
            Human
          </h1>

          {/* Description with <Claim> */}
          <div className="relative text-[13px] lg:text-[18px] leading-[1.4] max-w-[300px] lg:max-w-[440px]">
            <Claim>
              NMN and NAD<sup>+</sup> for cellular energy, focus and healthy
              aging.*
            </Claim>
          </div>

          {/* Action / Navigation Button */}
          <div className="relative">
            <LineChoiceButton
              line="human"
              href="/human"
              aria-label="Buy Human"
              className="bg-white text-fg px-[22px] py-[11px] lg:px-[30px] lg:py-4 text-[14px] lg:text-[16px] shadow-md focus-visible:ring-[rgb(248,220,134)]"
            >
              Buy Human →
            </LineChoiceButton>
          </div>
        </section>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 flex w-[88%] -translate-x-1/2 -translate-y-1/2 items-center gap-2 lg:h-[68%] lg:w-auto lg:flex-col"
        >
          <span className="h-px flex-1 bg-linear-to-r from-transparent to-product-amber lg:w-px lg:bg-linear-to-b" />
          <BrandMark className="size-[34px] lg:size-[46px]" />
          <span className="h-px flex-1 bg-linear-to-r from-product-amber to-transparent lg:w-px lg:bg-linear-to-b" />
        </div>

        {/* Pet Side (Right / Bottom on mobile) */}
        <section
          aria-labelledby="pet-section-title"
          className="relative w-full lg:w-1/2 min-h-[max(422px,50svh)] lg:h-auto lg:min-h-screen p-[22px] pb-[58px] lg:p-16 flex flex-col justify-center gap-3 lg:gap-[22px] overflow-hidden"
        >
          {/* Category Tag */}
          <p className="relative text-[11px] lg:text-[13px] font-bold tracking-[0.14em] uppercase">
            FOR YOUR PACK
          </p>

          {/* Heading */}
          <h2
            id="pet-section-title"
            className="relative font-archivo font-extrabold text-[56px] lg:text-[clamp(84px,8.5vw,128px)] leading-[0.95] tracking-[-0.01em] text-white"
          >
            Pet
          </h2>

          {/* Description with <Claim> */}
          <div className="relative text-[13px] lg:text-[18px] leading-[1.4] max-w-[300px] lg:max-w-[440px]">
            <Claim>
              NMN soft chews, oils and drops for dogs, cats and horses.*
            </Claim>
          </div>

          {/* Action / Navigation Button */}
          <div className="relative">
            <LineChoiceButton
              line="pet"
              href="/pet"
              aria-label="Buy Pet"
              className="bg-white text-fg px-[22px] py-[11px] lg:px-[30px] lg:py-4 text-[14px] lg:text-[16px] shadow-md focus-visible:ring-[rgb(42,23,16)]"
            >
              Buy Pet →
            </LineChoiceButton>
          </div>
        </section>

        {/* Global FDA Disclaimer Footer Bar */}
        <footer
          role="contentinfo"
          className="absolute left-0 right-0 bottom-0 z-20 px-3 py-1.5 lg:px-6 lg:py-2.5 text-[8px] lg:text-[10px] leading-[1.35] text-[rgb(42,23,16)] bg-[rgba(255,246,234,0.85)] text-center backdrop-blur-xs"
        >
          *These statements have not been evaluated by the Food and Drug
          Administration. These products are not intended to diagnose, treat,
          cure or prevent any disease.
        </footer>
      </main>
    </>
  );
}
