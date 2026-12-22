import Image from "next/image";
import { MobileSource } from "./mobile-source";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "./home-grid";

export function CrossLineBanner() {
  return (
    <section
      aria-labelledby="cross-line-title"
      data-theme="dark"
      className="relative isolate overflow-clip bg-bg-elevated text-fg"
    >
      <picture>
        <MobileSource src="/heroes/human-dog-square.webp" />
        <Image
          src="/heroes/pet-border-collie-wide.webp"
          alt="Border collie running through a meadow at dusk"
          width={1933}
          height={814}
          sizes="100vw"
          className="aspect-square w-full object-cover object-[95%_50%] mask-b-from-80% md:absolute md:inset-0 md:-z-10 md:aspect-auto md:h-full md:object-right md:mask-none"
        />
      </picture>
      <div
        className={`${homeGrid} flex flex-col items-start justify-center pb-12 pt-4 md:min-h-[42vw] md:py-[4vw]`}
      >
        <h2 id="cross-line-title" className={`${sectionTitle} md:max-w-[36vw]`}>
          Your dog ages too
        </h2>
        <p className={`${sectionText} mt-4 md:mt-[1.5vw] md:max-w-[32vw]`}>
          NMN soft chews, oils and drops for dogs, cats and horses. For animal
          use only.
        </p>
        <Link href="/pet" className={`${primaryButton} mt-6 md:mt-[2vw]`}>
          Visit Nadeon Pet →
        </Link>
      </div>
    </section>
  );
}
