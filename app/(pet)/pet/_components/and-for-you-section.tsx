import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

export function AndForYouSection() {
  return (
    <section
      aria-labelledby="and-for-you-heading"
      data-theme="dark"
      className="relative isolate overflow-clip bg-bg-elevated text-fg"
    >
      <Image
        src="/heroes/morning-routine.webp"
        alt="Woman at a sunlit table with a glass of water and a BioHack jar"
        width={1839}
        height={855}
        sizes="(min-width: 48rem) 100vw, 170vw"
        className="h-[78vw] w-full object-cover object-[72%_50%] mask-b-from-70% md:absolute md:inset-0 md:-z-10 md:h-full md:object-right-top md:mask-none"
      />
      <div
        className={`${homeGrid} flex flex-col items-start justify-center gap-4 pb-12 md:min-h-[36vw] md:gap-[1.4vw] md:py-[3vw]`}
      >
        <h2 id="and-for-you-heading" className={sectionTitle}>
          And for you
        </h2>
        <p className={`${sectionText} md:max-w-[28vw]`}>
          The same NMN science, in capsules, powders and tinctures.
        </p>
        <Link href="/human" className={primaryButton}>
          Visit Nadeon Human →
        </Link>
      </div>
    </section>
  );
}
