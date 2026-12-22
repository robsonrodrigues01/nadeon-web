import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { Claim } from "@/components/commerce/product-card/claim";

const pillars = [
  {
    title: "NAD+ drops with age",
    description:
      "Dogs make less NAD+ as they get older, the same way people do.",
    image: "/heroes/pet-why-molecule.webp",
  },
  {
    title: "NMN in every chew",
    description: "Each chew carries NMN, the direct building block of NAD+.*",
    image: "/heroes/pet-why-chew.webp",
  },
  {
    title: "Dose by weight",
    description: "From 1 chew under 20 lbs to 4 chews over 90 lbs.",
    image: "/heroes/pet-why-weight.webp",
  },
];

export function WhyNmnSection() {
  return (
    <section
      aria-labelledby="why-nmn-heading"
      data-theme="dark"
      className="bg-bg text-fg"
    >
      <div className={`${homeGrid} py-12 md:py-[max(3.5rem,4.6vw)]`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="why-nmn-heading" className={sectionTitle}>
            Why NMN for pets?
          </h2>
          <Link href="/science" className={primaryButton}>
            Read the science
          </Link>
        </div>
        <ul className="mt-4 grid gap-7 text-center md:grid-cols-3 md:gap-[2vw]">
          {pillars.map((pillar) => (
            <li key={pillar.title}>
              {/* Black studio background disappears against the brown. */}
              <Image
                src={pillar.image}
                alt=""
                width={557}
                height={449}
                sizes="(min-width: 48rem) 30vw, 90vw"
                className="w-full mix-blend-screen"
              />
              <h3 className="font-archivo text-[clamp(1.125rem,.8rem+.7vw,2rem)] font-black leading-tight tracking-tight">
                {pillar.title}
              </h3>
              <p className={`${sectionText} mx-auto mt-2 max-w-[28ch]`}>
                <Claim>{pillar.description}</Claim>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
