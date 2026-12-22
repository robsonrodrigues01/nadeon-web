import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const specs = [
  { stat: "90 to 120%", label: "Active content vs. label" },
  { stat: "≤ 10,000", label: "CFU/g total aerobic count" },
  { stat: "Negative", label: "Salmonella in 25 g" },
  { stat: "NASC", label: "Heavy metals within limits" },
];

export function QualityInNumbersSection({
  hasReports,
}: {
  hasReports: boolean;
}) {
  return (
    <section
      aria-labelledby="quality-in-numbers-heading"
      className="bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid items-center gap-8 py-12 md:grid-cols-[1fr_1.15fr] md:gap-[6vw] md:py-[max(3.5rem,4.6vw)]`}
      >
        <div>
          <h2 id="quality-in-numbers-heading" className={sectionTitle}>
            Release specs for every lot
          </h2>
          <p className={`${sectionText} my-5 text-fg-muted`}>
            Made in small lots in our Clifton, New Jersey lab. Every lot is
            numbered, dated and tracked.
            {!hasReports && " First lots publishing soon."}
          </p>
          <Link
            href={hasReports ? "/lab-results" : "/lab-results#lot-number-hint"}
            className={primaryButton}
          >
            {hasReports ? "Find my lot" : "How to find your lot"}
          </Link>
        </div>
        <dl className="divide-y divide-fg/25 border-y border-fg/25">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-baseline justify-between gap-4 py-4 md:py-[max(1rem,1.3vw)]"
            >
              <dt className="order-2 text-right font-semibold leading-snug text-accent-text lg:text-[clamp(1rem,.75rem+.4vw,1.5rem)]">
                {spec.label}
              </dt>
              <dd className="whitespace-nowrap font-archivo text-[clamp(1.25rem,.6rem+1.9vw,4rem)] font-black uppercase leading-none tracking-tight">
                {spec.stat}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
