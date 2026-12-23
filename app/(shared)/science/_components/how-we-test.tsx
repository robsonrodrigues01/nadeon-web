import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  itemTitle,
  outlineButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const STEPS = [
  "We trace the raw material.",
  "An independent lab tests every lot.",
  "The lot number goes on the jar.",
];

export function HowWeTest({ hasReports }: { hasReports: boolean }) {
  return (
    <section
      data-theme="dark"
      aria-labelledby="how-we-test"
      className="bg-bg text-fg md:grid md:grid-cols-[45%_55%]"
    >
      <div className="relative aspect-[897/700] md:aspect-auto md:min-h-[42.9vw]">
        <Image
          src="/heroes/biohack-label.webp"
          alt="Hand holding a BioHack bottle with the Supplement Facts label in view"
          fill
          sizes="(min-width: 48rem) 45vw, 100vw"
          className="object-cover"
        />
      </div>
      <div
        className={`${homeGrid} self-center py-10 md:mx-0 md:w-auto md:py-[max(2.5rem,3vw)] md:pl-[5vw] md:pr-[9%]`}
      >
        <h2 id="how-we-test" className={sectionTitle}>
          How we test
        </h2>
        <ol className="mt-6 divide-y divide-fg/25 md:mt-[2vw]">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-baseline gap-4 py-5 font-archivo text-[1.375rem] font-black leading-tight md:py-[1.5vw] lg:text-[clamp(1.375rem,.375rem+1.5vw,3rem)]"
            >
              <span aria-hidden="true" className="text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-5 border-t border-fg/25 pt-6 md:pt-[2vw]">
          {/* The file is 284 px wide, so it stays small and shows only the LOT field. */}
          <Image
            src="/heroes/biohack-lot.webp"
            alt="LOT and EXP fields on the BioHack label, shown before printing"
            width={284}
            height={116}
            sizes="284px"
            className="aspect-[170/116] w-32 rounded-lg object-cover object-left xl:w-34 2xl:w-42"
          />
          <div>
            <p className={itemTitle}>
              {hasReports
                ? "Look up the report for your lot."
                : "First lots publishing soon"}
            </p>
            <Link
              href={
                hasReports ? "/lab-results" : "/lab-results#lot-number-hint"
              }
              className={`${outlineButton} mt-3`}
            >
              {hasReports ? "Find my lot" : "How to find your lot number"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
