import { homeGrid, rowTitle, sectionText, sectionTitle } from "./home-grid";

const articles = [
  {
    tag: "Science · 6 min",
    title: "NMN vs NAD⁺: what is the difference?",
  },
  {
    tag: "Science · 5 min",
    title: "Why NAD⁺ declines with age",
  },
  {
    tag: "Routine · 4 min",
    title: "How to build a simple longevity routine",
  },
];

export function JournalSection() {
  return (
    <section
      aria-labelledby="journal-section-title"
      className="border-b border-border bg-bg text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(5rem,6vw)]`}>
        <h2 id="journal-section-title" className={sectionTitle}>
          Read before you buy
        </h2>
        <ul className="mt-8 divide-y divide-fg/25 border-y border-fg/25 md:mt-[3vw]">
          {articles.map(({ tag, title }) => (
            <li
              key={title}
              className="grid gap-x-[3vw] gap-y-2 py-6 md:grid-cols-[1fr_3fr_auto] md:items-baseline md:py-[max(1.5rem,2vw)]"
            >
              <span className={`${sectionText} font-semibold text-accent-text`}>
                {tag}
              </span>
              <h3 className={rowTitle}>{title}</h3>
              <span className={`${sectionText} text-fg-muted`}>
                Coming soon
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
