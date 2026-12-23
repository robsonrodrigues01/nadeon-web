import React from "react";

const DECLINE_REASONS = [
  {
    title: "More demand",
    body: "With age, enzymes such as CD38 and PARPs use up more NAD+.",
  },
  {
    title: "Less recycling",
    body: "The salvage pathway that recycles NAD+ may work less efficiently over time.",
  },
  {
    title: "Daily habits",
    body: "Sleep, activity and diet also influence how much NAD+ cells have.",
  },
];

const sectionClass =
  "w-full bg-bg text-fg py-14 sm:py-20 border-b border-border";
const innerClass = "max-w-7xl mx-auto px-5 sm:px-8 lg:px-12";
const eyebrowClass =
  "text-xs font-semibold uppercase tracking-widest text-fg-muted";
const h2Class =
  "font-archivo font-extrabold uppercase text-3xl sm:text-4xl text-fg";
const h3Class = "font-archivo font-bold text-xl text-fg";
const bodyClass = "text-base text-fg-muted leading-relaxed";

export function NadDeclineSection() {
  return (
    <section aria-labelledby="nad-decline" className={sectionClass}>
      <div
        className={`${innerClass} grid gap-10 lg:grid-cols-2 lg:items-start`}
      >
        <div className="space-y-3">
          <p className={eyebrowClass}>Why it declines</p>
          <h2 id="nad-decline" className={h2Class}>
            NAD+ and age
          </h2>
          <p className={bodyClass}>
            Studies in people and animals report that NAD+ levels tend to be
            lower in older tissues. Researchers point to a few reasons:
          </p>
        </div>
        <ol className="space-y-4">
          {DECLINE_REASONS.map((reason, index) => (
            <li
              key={reason.title}
              className="flex gap-4 rounded-card border border-border bg-bg-elevated p-5"
            >
              <span
                className="font-archivo font-extrabold text-2xl text-accent"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="space-y-1">
                <h3 className={h3Class}>{reason.title}</h3>
                <p className={bodyClass}>{reason.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
