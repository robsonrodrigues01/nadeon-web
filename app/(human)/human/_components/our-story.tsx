import Link from "next/link";
import { homeGrid } from "./home-grid";

const highlights = [
  { label: "Clifton, NJ", detail: "Our own lab" },
  { label: "Every lot", detail: "Numbered and dated" },
  { label: "Raw material", detail: "Tracked to the jar" },
];

export function OurStory() {
  return (
    <section
      id="our-story"
      aria-labelledby="our-story-title"
      className="scroll-mt-24 bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid gap-10 py-14 md:grid-cols-2 md:items-center md:gap-[6vw] md:py-[max(5rem,7vw)]`}
      >
        <div>
          <span className="text-xs font-bold tracking-[0.18em] text-accent-text lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
            OUR STORY
          </span>
          <h2
            id="our-story-title"
            className="mt-3 text-balance font-archivo text-[clamp(1.75rem,1rem+4vw,2.75rem)] font-black uppercase leading-none tracking-tight md:text-[clamp(1.75rem,.5rem+3.25vw,7rem)]"
          >
            Made by people who read labels
          </h2>
          <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-fg-muted lg:mt-[2vw] lg:text-[clamp(1rem,.625rem+.6vw,2rem)]">
            Nadeon Labs makes NMN and NAD⁺ formulas in small lots in our
            Clifton, New Jersey lab, for people and for the animals they love.
            Every lot is numbered, dated and tracked from raw material to jar.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-[1.75em] py-[.75em] text-sm font-bold uppercase tracking-wide text-accent-fg hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:mt-[2vw] lg:text-[clamp(.875rem,.5rem+.5vw,1.5rem)]"
          >
            About us
          </Link>
        </div>
        <dl className="divide-y divide-fg/25 border-y border-fg/25">
          {highlights.map(({ label, detail }) => (
            <div key={label} className="py-5 md:py-[max(1.25rem,2vw)]">
              <dt className="font-archivo text-[clamp(1.5rem,1rem+2vw,2rem)] font-black uppercase leading-none tracking-tight md:text-[clamp(1.5rem,.5rem+2.25vw,5rem)]">
                {label}
              </dt>
              <dd className="mt-2 text-base font-semibold text-accent-text lg:text-[clamp(1rem,.625rem+.6vw,2rem)]">
                {detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
