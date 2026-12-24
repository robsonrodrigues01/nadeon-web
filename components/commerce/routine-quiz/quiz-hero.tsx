import Image from "next/image";
import type { QuizPhoto } from "@/lib/quiz/routine";
import styles from "./routine-quiz.module.css";

/** The photo beside each question. The last one stays under the next wipe. */
export function QuizHero({
  photos,
  at,
  from,
}: {
  photos: QuizPhoto[];
  at: string;
  from?: string;
}) {
  return (
    <div className={styles.photo} aria-hidden="true">
      {photos.map((photo) => (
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
