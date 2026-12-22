import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const tiers = ["Up to 20 lbs", "21 to 50 lbs", "51 to 90 lbs", "Over 90 lbs"];

export function DoseByWeightSection() {
  return (
    <section
      aria-labelledby="dose-by-weight-heading"
      className="border-t border-border bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid items-center gap-6 py-12 md:grid-cols-[37%_1fr] md:gap-[4vw] md:py-[max(3.5rem,4.6vw)]`}
      >
        <Image
          src="/products/golden-years-2.webp"
          alt="Golden Years soft chews beside a food bowl"
          width={1000}
          height={1000}
          sizes="(min-width: 48rem) 34vw, 90vw"
          className="aspect-square w-full object-cover"
        />
        <div>
          <h2 id="dose-by-weight-heading" className={sectionTitle}>
            How many chews a day?
          </h2>
          <table className="mt-5 w-full md:mt-[1.6vw]">
            <caption className="sr-only">
              Daily soft chews by dog weight
            </caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Dog weight</th>
                <th scope="col">Chews per day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg/25 border-y border-fg/25">
              {tiers.map((range, i) => (
                <tr key={range}>
                  <th
                    scope="row"
                    className={`${sectionText} py-3.5 text-left font-medium md:py-[max(.875rem,1.3vw)]`}
                  >
                    {range}
                  </th>
                  <td className="flex items-center justify-between gap-3 py-3.5 md:py-[max(.875rem,1.3vw)]">
                    <span aria-hidden="true" className="flex gap-1.5">
                      {tiers.slice(0, i + 1).map((dot) => (
                        <span
                          key={dot}
                          className="size-[clamp(.75rem,1.3vw,1.5rem)] rounded-full bg-accent"
                        />
                      ))}
                    </span>
                    <span className="font-archivo text-[clamp(1.25rem,.7rem+1.4vw,3rem)] font-black leading-none tracking-tight">
                      {i + 1} {i ? "chews" : "chew"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`${sectionText} my-5 text-fg-muted`}>
            Example: a 35 lb dog takes 2 chews a day. Give with or after a meal.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/pet/dogs" className={primaryButton}>
              Shop chews for my dog
            </Link>
            <Link
              href="/pet/dose-calculator"
              className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
            >
              Calculate my pet&apos;s dose
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
