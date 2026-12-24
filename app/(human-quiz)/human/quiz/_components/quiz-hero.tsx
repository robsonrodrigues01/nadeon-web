import Image from "next/image";
import type { HumanStep } from "@/lib/quiz/human";
import styles from "./human-quiz.module.css";

export type Screen = "start" | HumanStep | "result";

const PHOTOS: { screen: Screen; src: string; position: string }[] = [
  { screen: "start", src: "/products/renew-6.webp", position: "54% 50%" },
  { screen: "goal", src: "/products/full-charge-6.webp", position: "66% 50%" },
  { screen: "want", src: "/products/prime-6.webp", position: "48% 50%" },
  { screen: "how", src: "/products/powerhouse-6.webp", position: "42% 50%" },
  { screen: "vitd", src: "/products/daylight-6.webp", position: "48% 50%" },
  { screen: "size", src: "/products/glow-6.webp", position: "58% 50%" },
];

/** The photo beside each question. The last one stays under the next wipe. */
export function QuizHero({ at, from }: { at: Screen; from?: Screen }) {
  return (
    <div className={styles.photo} aria-hidden="true">
      {PHOTOS.map((photo) => (
        <Image
          key={photo.screen}
          src={photo.src}
          alt=""
          fill
          sizes="(min-width: 900px) 42vw, 100vw"
          preload={photo.screen === "start"}
          style={{ objectPosition: photo.position }}
          className={
            photo.screen === at
              ? styles.on
              : photo.screen === from
                ? styles.was
                : undefined
          }
        />
      ))}
    </div>
  );
}
