import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
} from "@/app/(human)/human/_components/home-grid";

// shortcut: the NAD+ molecule is the chosen opening image, consider a photo only once a real one of our NMN exists.
export function ScienceHero() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="science-hero"
      className="overflow-clip bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid items-center gap-10 py-12 md:min-h-[40.9vw] md:grid-cols-2 md:gap-[4vw] md:py-[4vw]`}
      >
        <div>
          <h1
            id="science-hero"
            className="text-balance font-archivo text-[clamp(2.25rem,1rem+6vw,3.5rem)] font-black uppercase leading-[0.98] tracking-tight md:text-[clamp(2.25rem,.75rem+3.9vw,6rem)]"
          >
            The science of NAD+
          </h1>
          <p className={`${sectionText} mt-5 max-w-[48ch] md:mt-[1.75vw]`}>
            NAD+ is a coenzyme found in every living cell. Here is what it does,
            how NMN becomes NAD+, and how we test what goes into every jar.
            Plain language, careful claims.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 md:mt-[2.25vw]">
            <Link href="/human/shop" className={primaryButton}>
              Shop NMN formulas
            </Link>
            <Link href="/lab-results" className={outlineButton}>
              See lab results
            </Link>
          </div>
        </div>
        <Image
          src="/science/nad-molecule.svg"
          alt="Drawing of the NAD+ molecule, two halves of similar size joined in the middle"
          width={601}
          height={331}
          sizes="(min-width: 48rem) 45vw, 90vw"
          loading="eager"
          fetchPriority="high"
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
