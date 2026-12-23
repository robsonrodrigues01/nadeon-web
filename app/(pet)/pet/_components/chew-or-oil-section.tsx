import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  primaryButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { KITS_ENABLED } from "@/lib/launch";
import { Seen } from "@/components/seen";
import styles from "./chew-or-oil-section.module.css";

const formats = [
  {
    title: "Soft chews",
    description:
      "Pumpkin and chicken liver. No corn, wheat or soy. Fixed dose by weight.",
    cta: "Shop soft chews",
    image: "/products/more-good-years-2.webp",
    alt: "Border collie looking up at a soft chew beside a More Good Time pack",
  },
  {
    title: "Oils",
    description:
      "Drops on food, 0.5 mL per 20 lbs. Good for picky eaters, and pairs with the chews.",
    cta: "Shop oils",
    image: "/products/golden-years-oil-2.webp",
    alt: "Golden Years Oil beside a bowl of food",
  },
];

/** The dropper leaves the bottle, lets one drop fall on the food and returns. */
function OilDrop() {
  return (
    <div aria-hidden="true" className={styles.scene}>
      <Image
        src="/heroes/pet-oil-open.webp"
        alt=""
        width={142}
        height={294}
        sizes="(min-width: 48rem) 7vw, 13vw"
        className={styles.open}
      />
      <div className={styles.dropper}>
        <Image
          src="/heroes/pet-oil-tube.webp"
          alt=""
          width={28}
          height={300}
          sizes="28px"
          className={styles.tube}
        />
        <Image
          src="/heroes/pet-oil-cap.webp"
          alt=""
          width={142}
          height={204}
          sizes="(min-width: 48rem) 7vw, 13vw"
          className={styles.cap}
        />
      </div>
      <span className={styles.drop} />
      <span className={styles.splash} />
    </div>
  );
}

export function ChewOrOilSection() {
  return (
    <section aria-labelledby="chew-or-oil-heading" className="bg-bg text-fg">
      <div className={`${homeGrid} py-12 md:py-[max(3.5rem,4.6vw)]`}>
        <h2 id="chew-or-oil-heading" className={sectionTitle}>
          Pick the format that fits
        </h2>
        <div className="mt-6 grid gap-10 md:mt-[2vw] md:grid-cols-2 md:gap-[2vw]">
          {formats.map((format) => (
            <article key={format.title}>
              <Seen className="relative overflow-hidden">
                <Image
                  src={format.image}
                  alt={format.alt}
                  width={1000}
                  height={1000}
                  sizes="(min-width: 48rem) 45vw, 90vw"
                  className="aspect-square w-full object-cover"
                />
                {format.title === "Oils" && <OilDrop />}
              </Seen>
              <h3 className="mt-5 font-archivo text-[clamp(1.6rem,.8rem+1.9vw,4rem)] font-black uppercase leading-none tracking-tight">
                {format.title}
              </h3>
              <p className={`${sectionText} mb-4 mt-2`}>{format.description}</p>
              <Link href="/pet/dogs" className={primaryButton}>
                {format.cta}
              </Link>
            </article>
          ))}
        </div>
        {KITS_ENABLED && (
          <Link href="/pet/kits" className={`${outlineButton} mt-8`}>
            Get the bundle
          </Link>
        )}
      </div>
    </section>
  );
}
