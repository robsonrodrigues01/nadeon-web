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

        <div className="mt-10 divide-y divide-fg/25 border-y border-fg/25 lg:mt-[4vw]">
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
                <a
                  href={study.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${sectionText} mt-2 inline-flex min-h-11 items-center gap-1 font-bold underline decoration-fg/40 underline-offset-4 hover:decoration-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ui`}
                >
                  <span>
                    Read the study in {study.journal}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-[1.1em] shrink-0"
                  />
                </a>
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
      </div>
    </section>
  );
}
