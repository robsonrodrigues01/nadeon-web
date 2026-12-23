import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  homeGrid,
  itemTitle,
  outlineButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { PET_FAQS } from "./faq-data";
import styles from "./faq-section.module.css";

export function FaqSection() {
  return (
    <section aria-labelledby="faq-heading" className="bg-bg-elevated text-fg">
      <div
        className={`${homeGrid} grid items-center gap-8 py-12 md:grid-cols-[37%_1fr] md:gap-[4vw] md:py-[max(3.5rem,4.6vw)]`}
      >
        <Image
          src="/products/golden-years-6.webp"
          alt="Woman hugging a senior black Labrador beside Golden Years soft chews"
          width={1200}
          height={1200}
          sizes="(min-width: 48rem) 34vw, 90vw"
          className="aspect-square w-full object-cover"
        />
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 md:mb-[1.6vw]">
            <h2 id="faq-heading" className={sectionTitle}>
              Pet parent FAQ
            </h2>
            <Link href="/faq" className={outlineButton}>
              All FAQs
            </Link>
          </div>
          <div className="divide-y divide-fg/25 border-y border-fg/25">
            {PET_FAQS.map((faq) => (
              <details key={faq.question} className={`group ${styles.item}`}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 focus-visible:outline-2 focus-visible:outline-accent-ui md:py-[max(.75rem,1vw)] [&::-webkit-details-marker]:hidden">
                  <span className={itemTitle}>{faq.question}</span>
                  <Plus
                    aria-hidden="true"
                    className="size-[clamp(1.5rem,1.6vw,2.5rem)] shrink-0 text-accent-text transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  />
                </summary>
                <div className={`${styles.answer} text-fg-muted`}>
                  <p
                    className={`${sectionText} min-h-0 max-w-prose overflow-hidden after:block after:h-5`}
                  >
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
          <p className={`${sectionText} mt-4 text-fg-muted`}>
            Pet parent reviews: no reviews yet.{" "}
            <a
              href="https://instagram.com/nadeonlabs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-bold text-fg underline underline-offset-4"
            >
              Share your pack @nadeonlabs
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
