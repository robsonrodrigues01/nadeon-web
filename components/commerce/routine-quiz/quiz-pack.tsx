import type { CSSProperties } from "react";
import Image from "next/image";
import type { HumanSlug } from "@/lib/quiz/human";
import type { PetSlug } from "@/lib/quiz/pet";
import type { QuizProduct } from "@/lib/quiz/routine";
import styles from "./routine-quiz.module.css";

const skin = "color-mix(in srgb, var(--product-sky) 60%, var(--product-lilac))";
const peach =
  "color-mix(in srgb, var(--product-coral) 45%, var(--product-amber))";
const TONE: Record<HumanSlug | PetSlug, string> = {
  biohack: "var(--product-lilac)",
  "biohack-powder": "var(--product-lilac)",
  "full-charge": "var(--product-amber)",
  prime: "var(--product-mint)",
  renew: "var(--product-rose)",
  powerhouse: "var(--accent)",
  glow: "color-mix(in srgb, var(--product-coral) 60%, var(--product-amber))",
  "fresh-start": skin,
  "double-shot": skin,
  "cold-brew": "var(--product-sky)",
  "day-shift": skin,
  "night-shift":
    "color-mix(in srgb, var(--product-lilac) 60%, var(--product-sky))",
  daylight: "color-mix(in srgb, var(--product-amber) 70%, var(--accent))",
  "more-good-years": "var(--product-mint)",
  "more-good-years-oil": "var(--product-mint)",
  "second-wind": "var(--product-mint)",
  "golden-years": "var(--product-amber)",
  "golden-years-oil": "var(--product-amber)",
  "still-sharp": "var(--product-sky)",
  "still-sharp-oil": "var(--product-sky)",
  "shine-on": "var(--product-coral)",
  "shine-on-oil": "var(--product-coral)",
  "good-days": peach,
  "high-jump": "var(--product-lilac)",
  "purr-mode": "var(--product-mint)",
  "long-stride": peach,
  "solid-ground": "var(--accent)",
};
const HEIGHT = { jar: 350, pouch: 530, box: 680 };

/** The product's color and its place in the cascade. */
export const slot = (index: number, slug?: string) =>
  ({
    "--i": index,
    ...(slug && { "--tone": TONE[slug as keyof typeof TONE] }),
  }) as CSSProperties;

export function QuizPack({
  slug,
  product,
  className = "",
  alt = "",
}: {
  slug: string;
  product?: QuizProduct;
  className?: string;
  alt?: string;
}) {
  if (!product) return null;
  const { shape } = product;
  return (
    <Image
      data-pack
      // The store photo of the skincare boxes has too much white around it.
      src={shape === "box" ? `/quiz/${slug}.webp` : product.image}
      alt={alt}
      width={350}
      height={HEIGHT[shape ?? "box"]}
      sizes="350px"
      loading="eager"
      className={`${className} ${(shape && styles[shape]) ?? ""} ${slug === "biohack" ? styles.lid : ""}`}
    />
  );
}
