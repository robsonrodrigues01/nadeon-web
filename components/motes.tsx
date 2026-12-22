import type { CSSProperties } from "react";
import styles from "./motes.module.css";

// left %, top %, size, seconds per loop, seconds already elapsed
const motes = [
  [4, 78, 1, 11, 2],
  [12, 60, 0.6, 14, 9],
  [21, 88, 0.8, 12, 5],
  [29, 70, 0.5, 16, 12],
  [38, 92, 1.2, 13, 7],
  [47, 64, 0.6, 15, 1],
  [55, 84, 0.9, 11, 8],
  [63, 74, 0.5, 14, 4],
  [71, 90, 1.1, 12, 10],
  [79, 66, 0.7, 16, 3],
  [88, 82, 1, 13, 6],
  [95, 70, 0.6, 15, 13],
  [8, 45, 0.5, 13, 5],
  [25, 38, 0.7, 15, 11],
  [43, 50, 0.5, 12, 8],
  [59, 42, 0.8, 16, 2],
  [75, 48, 0.5, 14, 9],
  [91, 40, 0.7, 13, 12],
];

/** Gold drops or dust drifting up. Stops with the slideshow pause button. */
export function Motes({
  kind,
  className = "",
}: {
  kind: "drops" | "dust";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-hidden ${styles[kind]} ${className}`}
    >
      {motes.map(([left, top, size, loop, elapsed]) => (
        <span
          key={left}
          className={styles.mote}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              "--size": size,
              animationDuration: `${loop}s`,
              animationDelay: `-${elapsed}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
