import type { CSSProperties } from "react";
import Image from "next/image";
import { ROUTINE, type HumanSlug, type QuizProduct } from "@/lib/quiz/human";
import styles from "./human-quiz.module.css";

const skin = "color-mix(in srgb, var(--product-sky) 60%, var(--product-lilac))";
const TONE: Record<HumanSlug, string> = {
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
};

/** The product's color and its place in the cascade. */
export const slot = (index: number, slug?: HumanSlug) =>
  ({
    "--i": index,
    ...(slug && { "--tone": TONE[slug] }),
  }) as CSSProperties;

export function QuizPack({
  slug,
  product,
  className = "",
  alt = "",
}: {
  slug: HumanSlug;
  product?: QuizProduct;
  className?: string;
  alt?: string;
}) {
  if (!product) return null;
  const { shape } = ROUTINE[slug];
  return (
    <Image
      data-pack
      // The store photo of the skincare boxes has too much white around it.
      src={shape === "box" ? `/quiz/${slug}.webp` : product.image}
      alt={alt}
      width={350}
      height={shape === "jar" ? 350 : 680}
      sizes="350px"
      loading="eager"
      className={`${className} ${shape ? styles[shape] : ""} ${slug === "biohack" ? styles.lid : ""}`}
    />
  );
}
