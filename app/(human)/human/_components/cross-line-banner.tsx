import Image from "next/image";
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
      className="relative isolate overflow-clip bg-bg text-fg"
    >
      <Image
        src="/heroes/golden-years-d.webp"
        alt="Senior golden retriever lying behind a pouch of Golden Years soft chews"
        width={1672}
        height={941}
        sizes="(max-width: 767px) 135vw, 100vw"
        className="aspect-[4/3] w-full object-cover object-right md:absolute md:inset-0 md:-z-10 md:aspect-auto md:h-full md:object-right-top"
      />
      <div
        className={`${homeGrid} flex flex-col items-start justify-center py-10 md:min-h-[52vw] md:py-[4vw]`}
      >
        <h2 id="cross-line-title" className={`${sectionTitle} md:max-w-[34vw]`}>
          Your dog ages too
        </h2>
        <p className={`${sectionText} mt-4 md:mt-[1.5vw] md:max-w-[30vw]`}>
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
