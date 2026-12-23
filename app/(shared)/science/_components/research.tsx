import { ArrowUpRight } from "lucide-react";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import type { Study } from "./research-data";

const DETAILS = [
  ["measured", "What was measured"],
  ["found", "What it found"],
  ["limit", "Limit"],
  ["funding", "Funding"],
] as const;

const SUMMARY = [
  {
    title: "What we know so far",
    points: [
      "Taking NMN can raise NAD+ levels in blood.",
      "A 2026 review of NMN trials, none longer than 24 weeks, found no clear increase in side effects.",
      "The same review found no clear benefit for weight, blood sugar or cholesterol.",
    ],
  },
  {
    title: "What we do not know yet",
    points: [
      "Whether higher NAD+ in blood leads to a health benefit.",
      "What happens when people take NMN for years.",
      "Which dose works best.",
      "How well NAD+ itself works when taken by mouth. Research in people is very limited.",
    ],
  },
];

const REVIEW_HREF = "https://doi.org/10.3390/nu18142251";

const DOTS_PER_ROW = 15;
const tookNmnDot = "fill-accent stroke-accent";
const otherDot = "fill-none stroke-fg/60";

function PeopleDots({ people, tookNmn }: Pick<Study, "people" | "tookNmn">) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${DOTS_PER_ROW * 10} ${Math.ceil(people / DOTS_PER_ROW) * 10}`}
      className="mt-4 block w-full max-w-80 lg:max-w-[22vw]"
    >
      {Array.from({ length: people }, (_, index) => (
        <circle
          key={index}
          cx={(index % DOTS_PER_ROW) * 10 + 5}
          cy={Math.floor(index / DOTS_PER_ROW) * 10 + 5}
          r={3.25}
          data-nmn={index < tookNmn || undefined}
          className={index < tookNmn ? tookNmnDot : otherDot}
        />
      ))}
    </svg>
  );
}

function LegendDot({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 10 10" className="size-[1em] shrink-0">
      <circle cx={5} cy={5} r={3.75} className={className} />
    </svg>
  );
}

function SourceLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${sectionText} mt-2 inline-flex min-h-11 items-center gap-1 font-bold underline decoration-fg/40 underline-offset-4 hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui`}
    >
      <span>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
      <ArrowUpRight aria-hidden="true" className="size-[1.1em] shrink-0" />
    </a>
  );
}

export function Research({ studies }: { studies: Study[] }) {
  if (studies.length === 0) return null;

  return (
    <section
      data-theme="dark"
      aria-labelledby="research"
      className="bg-bg text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <div className="lg:grid lg:grid-cols-[1fr_1fr] lg:gap-[5vw]">
          <h2 id="research" className={sectionTitle}>
            What the research says
          </h2>
          <div className={`${sectionText} mt-5 max-w-[60ch] lg:mt-0`}>
            <p className="text-pretty">
              Research on NMN in people is still early. These studies are small
              and short. They measured NAD+ in blood, and that is not the same
              as showing a health benefit.
            </p>
            <p className="mt-4 text-pretty font-bold">
              These studies did not test Nadeon products. They do not show that
              our products will have the same results.
            </p>
          </div>
        </div>

        <p
          aria-hidden="true"
          className={`${sectionText} mt-10 flex flex-wrap items-center gap-x-6 gap-y-1 lg:mt-[4vw]`}
        >
          <span>Each dot is one person.</span>
          <span className="flex items-center gap-2">
            <LegendDot className={tookNmnDot} />
            Took NMN
          </span>
          <span className="flex items-center gap-2">
            <LegendDot className={otherDot} />
            Did not take NMN
          </span>
        </p>
        <div className="mt-5 divide-y divide-fg/25 border-y border-fg/25 lg:mt-[1.5vw]">
          {studies.map((study) => (
            <article
              key={study.id}
              aria-labelledby={study.id}
              className="py-8 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-[4vw] lg:py-[max(2rem,2.75vw)]"
            >
              <div>
                <h3
                  id={study.id}
                  className="font-archivo text-[1.375rem] font-black leading-tight lg:text-[clamp(1.375rem,.5rem+1.15vw,2.5rem)]"
                >
                  {study.title}
                </h3>
                <p className={`${sectionText} mt-2 text-pretty`}>
                  {study.participants}
                </p>
                <PeopleDots people={study.people} tookNmn={study.tookNmn} />
                <SourceLink href={study.href}>
                  Read the study in {study.journal}
                </SourceLink>
              </div>
              <dl className="mt-5 grid gap-x-[3vw] gap-y-5 sm:grid-cols-2 lg:mt-0">
                {DETAILS.map(([key, label]) => (
                  <div key={key}>
                    <dt className={itemTitle}>{label}</dt>
                    <dd
                      className={`${sectionText} mt-1 text-pretty text-fg-muted`}
                    >
                      {study[key]}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-10 md:mt-[4vw] md:grid-cols-2 md:gap-[5vw]">
          {SUMMARY.map(({ title, points }) => (
            <div key={title}>
              <h3 className={itemTitle}>{title}</h3>
              <ul className="mt-4 divide-y divide-fg/25 border-y border-fg/25">
                {points.map((point) => (
                  <li key={point} className={`${sectionText} text-pretty py-4`}>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <SourceLink href={REVIEW_HREF}>
          Read the 2026 review in Nutrients
        </SourceLink>
      </div>
    </section>
  );
}
