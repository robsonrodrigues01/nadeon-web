import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { ScienceFaq, type ScienceFaqItem } from "./science-faq";

export function ScienceQuestions({ items }: { items: ScienceFaqItem[] }) {
  return (
    <section
      aria-labelledby="science-faq-title"
      className="bg-bg-elevated text-fg"
    >
      <div
        className={`${homeGrid} grid gap-8 py-14 md:grid-cols-[38%_1fr] md:items-start md:gap-[5vw] md:py-[max(4rem,5.5vw)]`}
      >
        <Image
          src="/science/questions-sofa.webp"
          alt="Woman with long dark hair leaning on a sofa with a cream mug, looking to one side"
          width={1500}
          height={1500}
          sizes="(min-width: 48rem) 42vw, 90vw"
          className="aspect-square w-full object-cover md:aspect-[4/5] 2xl:aspect-square"
        />
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 md:mb-[2vw]">
            <h2 id="science-faq-title" className={sectionTitle}>
              Science questions
            </h2>
            <Link href="/faq" className={outlineButton}>
              All FAQs
            </Link>
          </div>
          <ScienceFaq items={items} />
          <p
            role="note"
            className="mt-6 max-w-[75ch] text-xs leading-relaxed text-fg-muted lg:text-[clamp(.75rem,.5rem+.3vw,1.125rem)]"
          >
            *These statements have not been evaluated by the Food and Drug
            Administration. These products are not intended to diagnose, treat,
            cure or prevent any disease.
          </p>
        </div>
      </div>
    </section>
  );
}
