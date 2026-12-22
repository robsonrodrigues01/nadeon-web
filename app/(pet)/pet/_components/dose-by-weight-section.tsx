"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";

const tiers = [
  { range: "Up to 20 lbs", max: 20 },
  { range: "21 to 50 lbs", max: 50 },
  { range: "51 to 90 lbs", max: 90 },
  { range: "Over 90 lbs", max: Infinity },
];

// Where each chew lands, in % of the bowl opening.
const landings = [
  "left-[20%] bottom-0 -rotate-12",
  "left-[48%] bottom-0 rotate-20",
  "left-[1%] bottom-[1%] rotate-30",
  "left-[34%] bottom-[8%] rotate-6",
];

export function DoseByWeightSection() {
  const [weight, setWeight] = useState(35);
  const chews = tiers.findIndex((tier) => weight <= tier.max) + 1;
  const dose = `${chews} ${chews > 1 ? "chews" : "chew"}`;
  return (
    <section
      aria-labelledby="dose-by-weight-heading"
      className="border-t border-border bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid items-center gap-6 py-12 md:grid-cols-[37%_1fr] md:gap-[4vw] md:py-[max(3.5rem,4.6vw)]`}
      >
        <div className="relative">
          <Image
            src="/heroes/golden-years-bowl.webp"
            alt="Golden Years soft chews beside a food bowl"
            width={1000}
            height={1000}
            sizes="(min-width: 48rem) 34vw, 90vw"
            className="aspect-square w-full object-cover"
          />
          {/* Ends at the front rim, so the chews look like they are inside. */}
          <div
            aria-hidden="true"
            className="absolute left-[11.2%] top-0 h-[67.5%] w-[30.4%] overflow-hidden rounded-b-[50%_3.4%]"
          >
            {landings.map((landing, i) => (
              <Image
                key={landing}
                src="/heroes/pet-pathway-chew.webp"
                alt=""
                width={331}
                height={326}
                sizes="(min-width: 48rem) 4vw, 11vw"
                className={`absolute w-[36%] transition-[translate,opacity] motion-reduce:transition-none ${landing} ${i < chews ? "duration-500 ease-in" : "translate-y-[-500%] opacity-0 duration-300 ease-out"}`}
                style={{ transitionDelay: i < chews ? `${i * 70}ms` : "0ms" }}
              />
            ))}
          </div>
        </div>
        <div>
          <h2 id="dose-by-weight-heading" className={sectionTitle}>
            How many chews a day?
          </h2>
          <label
            htmlFor="dog-weight"
            className={`${sectionText} mt-5 flex items-baseline justify-between gap-4 font-bold md:mt-[1.6vw]`}
          >
            My dog weighs
            <span className="font-archivo text-[clamp(1.25rem,.7rem+1.4vw,3rem)] font-black leading-none tracking-tight">
              {weight} lbs
            </span>
          </label>
          <input
            id="dog-weight"
            type="range"
            min={5}
            max={150}
            value={weight}
            onChange={(event) => setWeight(Number(event.target.value))}
            aria-valuetext={`${weight} lbs, ${dose} a day`}
            className="h-11 w-full cursor-pointer accent-accent-ui focus-visible:outline-2 focus-visible:outline-accent-ui"
          />
          <table className="mt-2 w-full">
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
              {tiers.map(({ range }, i) => (
                <tr
                  key={range}
                  className={`transition-colors motion-reduce:transition-none ${i + 1 === chews ? "bg-accent/25" : ""}`}
                >
                  <th
                    scope="row"
                    className={`${sectionText} py-3.5 pl-3 text-left font-medium md:py-[max(.875rem,1.3vw)]`}
                  >
                    {range}
                  </th>
                  <td className="flex items-center justify-between gap-3 py-3.5 pr-3 md:py-[max(.875rem,1.3vw)]">
                    <span aria-hidden="true" className="flex gap-1.5">
                      {tiers.slice(0, i + 1).map(({ range: dot }) => (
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
            Example: a {weight} lb dog takes {dose} a day. Give with or after a
            meal.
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
