import Image from "next/image";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const REASONS = [
  {
    title: "More demand",
    body: "In animal studies, an enzyme called CD38 becomes more active with age and uses up more NAD+. Evidence in people is still limited.",
  },
  {
    title: "Less recycling",
    body: "The salvage pathway that recycles NAD+ may work less efficiently over time.",
  },
  {
    title: "Daily habits",
    body: "In one study, older adults who exercised regularly had muscle NAD+ closer to that of younger adults.",
  },
];

export function NadAndAge() {
  return (
    <section aria-labelledby="nad-age" className="bg-bg text-fg">
      <div
        className={`${homeGrid} grid gap-8 py-14 md:py-[max(4rem,5.5vw)] lg:grid-cols-2 lg:items-center lg:gap-[5vw]`}
      >
        {/* Any crop narrower than square cuts the phone or a head. */}
        <Image
          src="/science/age-selfie.webp"
          alt="Young man and an older woman smiling as he takes a photo of them with his phone"
          width={1680}
          height={1400}
          sizes="(min-width: 64rem) 43vw, 90vw"
          className="h-auto w-full lg:order-last"
        />
        <div>
          <h2 id="nad-age" className={sectionTitle}>
            NAD+ and age
          </h2>
          <p
            className={`${sectionText} mt-4 max-w-[60ch] text-pretty lg:mt-[1.25vw]`}
          >
            Animal studies and some small human studies report lower NAD+ in
            certain older tissues. Results in people are mixed, and a 2026 study
            found that NAD+ in whole blood stayed stable with age. Where levels
            are lower, researchers point to a few reasons:
          </p>
          <ul className="mt-6 divide-y divide-fg/25 border-y border-fg/25 lg:mt-[2vw]">
            {REASONS.map(({ title, body }) => (
              <li key={title} className="py-4 lg:py-[max(1rem,1.25vw)]">
                <h3 className={itemTitle}>{title}</h3>
                <p
                  className={`${sectionText} mt-1.5 max-w-[60ch] text-pretty text-fg-muted`}
                >
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
