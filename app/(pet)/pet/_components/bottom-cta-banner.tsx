"use client";

import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { NEWSLETTER_ENABLED } from "@/lib/launch";
import { useMarket } from "@/lib/market/context";
import { formatFreeShippingLabel } from "@/lib/market/shipping";

export function BottomCtaBanner() {
  const { market } = useMarket();
  const shipping = formatFreeShippingLabel(market, "pet");
  return (
    <section
      aria-labelledby="bottom-cta-heading"
      data-theme="dark"
      className="relative isolate overflow-clip bg-bg text-fg md:min-h-[max(65vw,calc(45.6vw+17rem))]"
    >
      <div
        className={`${homeGrid} flex flex-col items-center pt-12 text-center md:pt-[max(2.5rem,3.4vw)]`}
      >
        <h2 id="bottom-cta-heading" className={sectionTitle}>
          Give them more good years.
        </h2>
        <p className={`${sectionText} mt-3`}>
          {NEWSLETTER_ENABLED && (
            <strong className="block text-accent-text">
              10% off your first order
            </strong>
          )}
          {shipping && `${shipping} · `}Cancel anytime
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/pet/dogs" className={primaryButton}>
            Shop dog chews
          </Link>
          <Link href="/pet/quiz" className={outlineButton}>
            Find the right formula
          </Link>
        </div>
      </div>
      <Image
        src="/heroes/pet-beagle-cat.webp"
        alt="Beagle and tabby cat resting behind Golden Years, Purr Mode and More Good Time"
        width={1672}
        height={941}
        sizes="(min-width: 48rem) 100vw, 180vw"
        className="-z-10 -mt-[6vw] h-[100vw] w-full object-cover mask-t-from-78% md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:h-auto md:mask-t-from-74%"
      />
    </section>
  );
}
