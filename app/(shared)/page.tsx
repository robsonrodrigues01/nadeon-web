import React from "react";
import { EntranceVideo } from "./_components/entrance-video";
import { buildMetadata, buildOrganizationJsonLd, JsonLd } from "@/lib/seo";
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
        className="relative w-full min-h-dvh overflow-hidden flex flex-col lg:flex-row bg-fg text-white font-sans"
        id="main-content"
        tabIndex={-1}
      >
        <EntranceVideo />

        {/* Human Side (Left / Top on mobile) */}
        <section
          aria-labelledby="human-section-title"
          className="relative w-full lg:w-1/2 min-h-[max(300px,50dvh)] lg:h-auto lg:min-h-screen p-[22px] lg:p-16 flex flex-col justify-center gap-3 lg:gap-[22px] overflow-hidden"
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

          <div className="relative text-[13px] lg:text-[18px] leading-[1.4] max-w-[300px] lg:max-w-[440px]">
            NMN and NAD<sup>+</sup> supplements in capsules, powders and
            tinctures.
          </div>

          {/* Action / Navigation Button */}
          <div className="relative">
            <LineChoiceButton
              line="human"
              href="/human"
              aria-label="Shop Human"
              className="bg-white text-fg px-[22px] py-[11px] lg:px-[30px] lg:py-4 text-[14px] lg:text-[16px] shadow-md focus-visible:ring-[rgb(248,220,134)]"
            >
              Shop Human →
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
          className="relative w-full lg:w-1/2 min-h-[max(300px,50dvh)] lg:h-auto lg:min-h-screen p-[22px] lg:p-16 flex flex-col justify-center lg:items-end lg:text-right gap-3 lg:gap-[22px] overflow-hidden"
        >
          {/* Category Tag */}
          <p className="relative text-[11px] lg:text-[13px] font-bold tracking-[0.14em] uppercase">
            FOR YOUR PETS
          </p>

          {/* Heading */}
          <h2
            id="pet-section-title"
            className="relative font-archivo font-extrabold text-[56px] lg:text-[clamp(84px,8.5vw,128px)] leading-[0.95] tracking-[-0.01em] text-white"
          >
            Pet
          </h2>

          <div className="relative text-[13px] lg:text-[18px] leading-[1.4] max-w-[300px] lg:max-w-[440px]">
            NMN soft chews, oils and drops for dogs, cats and horses.
          </div>

          {/* Action / Navigation Button */}
          <div className="relative">
            <LineChoiceButton
              line="pet"
              href="/pet"
              aria-label="Shop Pet"
              className="bg-white text-fg px-[22px] py-[11px] lg:px-[30px] lg:py-4 text-[14px] lg:text-[16px] shadow-md focus-visible:ring-[rgb(42,23,16)]"
            >
              Shop Pet →
            </LineChoiceButton>
          </div>
        </section>
      </main>
    </>
  );
}
