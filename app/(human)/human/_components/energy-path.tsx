import { Pause, Play } from "lucide-react";
import styles from "./energy-path.module.css";

// Glowing line behind the drawings of a three-step section (Human and Pet homes).
export function EnergyPath({
  className,
  viewBox,
  line,
  strands,
}: {
  className: string;
  viewBox: string;
  line: string;
  strands: string[];
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio="none"
      className={`${styles.path} ${className}`}
    >
      <path d={line} className={styles.haze} />
      <path d={line} className={styles.halo} />
      {strands.map((d) => (
        <path key={d} d={d} className={styles.strand} />
      ))}
      <path d={line} className={styles.line} />
      <path d={strands[0]} className={styles.dust} />
      <path d={line} className={styles.sparks} />
    </svg>
  );
}

// Endless motion needs a way to stop it (WCAG 2.2.2). CSS reads the checkbox.
export function PauseMotion() {
  return (
    <label
      className={`${styles.pause} absolute bottom-2 right-2 size-11 cursor-pointer place-items-center rounded-full text-fg-muted hover:text-fg has-focus-visible:outline-2 has-focus-visible:outline-accent-ui`}
    >
      <input type="checkbox" className="peer sr-only" />
      <span className="sr-only">Pause animation</span>
      <Pause size={16} aria-hidden="true" className="peer-checked:hidden" />
      <Play
        size={16}
        aria-hidden="true"
        className="hidden peer-checked:block"
      />
    </label>
  );
}
