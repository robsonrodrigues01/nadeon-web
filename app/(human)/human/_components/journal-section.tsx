import Image from "next/image";
import { homeGrid, itemTitle, sectionText, sectionTitle } from "./home-grid";

const articles = [
  {
    tag: "Science · 6 min",
    title: "NMN vs NAD⁺: what is the difference?",
    image: "/heroes/capsules-d.webp",
    size: [2172, 724],
    position: "object-[88%_50%]",
  },
  {
    tag: "Science · 5 min",
    title: "Why NAD⁺ declines with age",
    image: "/products/renew-6.webp",
    size: [1200, 1200],
    position: "object-[50%_12%]",
  },
  {
    tag: "Routine · 4 min",
    title: "How to build a simple longevity routine",
    image: "/products/glow-6.webp",
    size: [1200, 1200],
    position: "object-[50%_20%]",
  },
];

export function JournalSection() {
  return (
    <section
      aria-labelledby="journal-section-title"
      className="border-t border-border bg-bg text-fg"
    >
      <div className={`${homeGrid} py-12 md:py-[max(4rem,5vw)]`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="journal-section-title" className={sectionTitle}>
            Read before you buy
          </h2>
          <p className={`${sectionText} font-semibold text-accent-text`}>
            Coming soon
          </p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 md:mt-[2vw] md:grid-cols-[2fr_1fr] md:grid-rows-2 md:gap-[1vw]">
          {articles.map(({ tag, title, image, size, position }, i) => (
            <article
              key={title}
              className={`relative isolate flex aspect-[4/3] w-full min-w-0 items-end overflow-clip md:aspect-auto ${
                i ? "md:min-h-[21vw]" : "md:row-span-2"
              }`}
            >
              <Image
                src={image}
                alt=""
                width={size[0]}
                height={size[1]}
                sizes={i ? "(min-width: 48rem) 30vw, 90vw" : "130vw"}
                className={`absolute inset-0 -z-10 h-full w-full object-cover ${position}`}
              />
              <div className="w-full bg-linear-to-t from-fg via-fg/85 to-transparent px-5 pb-5 pt-20 text-bg-elevated md:px-[1.75vw] md:pb-[1.5vw] md:pt-[6vw]">
                <p className="text-sm font-semibold lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
                  {tag}
                </p>
                <h3
                  className={
                    i
                      ? `${itemTitle} mt-1`
                      : "mt-1 text-balance font-archivo text-2xl font-extrabold leading-tight tracking-tight lg:text-[clamp(1.75rem,.75rem+1.75vw,4rem)]"
                  }
                >
                  {title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
