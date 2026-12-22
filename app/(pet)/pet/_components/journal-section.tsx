import Image from "next/image";
import {
  homeGrid,
  itemTitle,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const articles = [
  {
    tag: "Joints · 5 min",
    title: "7 signs your dog's joints need support",
    image: "/products/golden-years-oil-6.webp",
    position: "object-[50%_45%]",
  },
  {
    tag: "Calm · 6 min",
    title: "Senior dog, anxious nights: what helps",
    image: "/products/still-sharp-6.webp",
    position: "object-[50%_20%]",
  },
  {
    tag: "Guide · 4 min",
    title: "How to dose supplements by weight",
    image: "/products/good-days-6.webp",
    position: "object-[40%_25%]",
  },
];

export function JournalSection() {
  return (
    <section aria-labelledby="journal-heading" className="bg-bg text-fg">
      <div className={`${homeGrid} py-12 md:py-[max(3.5rem,4.6vw)]`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="journal-heading" className={sectionTitle}>
            For pet parents
          </h2>
          <p className={`${sectionText} font-semibold text-accent-text`}>
            Coming soon
          </p>
        </div>
        <div className="mt-6 grid gap-3 md:mt-[2vw] md:grid-cols-[2fr_1fr] md:grid-rows-2 md:gap-[1vw]">
          {articles.map(({ tag, title, image, position }, i) => (
            <article
              key={title}
              className={`relative isolate flex aspect-[4/3] min-w-0 items-end overflow-clip md:aspect-auto ${i ? "md:min-h-[21vw]" : "md:row-span-2"}`}
            >
              <Image
                src={image}
                alt=""
                width={1200}
                height={1200}
                sizes={
                  i
                    ? "(min-width: 48rem) 30vw, 90vw"
                    : "(min-width: 48rem) 60vw, 90vw"
                }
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
