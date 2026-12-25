import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
} from "@/app/(human)/human/_components/home-grid";

export function AboutHero() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="about-story"
      className="relative isolate overflow-clip bg-bg text-fg"
    >
      <div className="aspect-[1/1.02] overflow-hidden mask-b-from-65% md:absolute md:inset-0 md:-z-10 md:aspect-auto md:mask-b-from-100%">
        <Image
          src="/heroes/about-reading.webp"
          alt="Woman on a sofa reading the label on a BioHack jar, with her dog beside her"
          width={2400}
          height={1350}
          sizes="(min-width: 48rem) 100vw, 182vw"
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-[78%_50%] md:object-[60%_0%]"
        />
        <div className="absolute inset-0 hidden bg-linear-to-r from-bg/90 via-bg/75 via-32% to-transparent to-60% md:block" />
      </div>
      <div
        className={`${homeGrid} relative -mt-8 pb-12 md:mt-0 md:grid md:min-h-[max(34rem,46vw)] md:content-center md:py-[4vw]`}
      >
        <div className="md:max-w-[42%]">
          <h1
            id="about-story"
            className="text-balance font-archivo text-[clamp(2.5rem,1rem+7vw,4rem)] font-black uppercase leading-[0.98] tracking-tight md:text-[clamp(2.5rem,.75rem+4.2vw,6rem)]"
          >
            Small lots. Big care.
          </h1>
          <p className={`${sectionText} mt-5 max-w-[46ch] md:mt-[1.75vw]`}>
            Nadeon Labs makes NMN and NAD+ formulas for people and for the
            animals they love. We do it in our own lab, in small numbered lots,
            so every jar can be traced back to the batch it came from.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 md:mt-[2.25vw]">
            <Link href="/human/shop" className={primaryButton}>
              Shop the human line
            </Link>
            <Link href="/pet" className={outlineButton}>
              Shop for pets
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
