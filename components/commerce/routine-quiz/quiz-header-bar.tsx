import type { ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import styles from "./routine-quiz.module.css";

export function QuizHeaderBar({
  line,
  className = "",
  children,
}: {
  line: "human" | "pet";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`${styles.header} ${className}`}>
      <Link
        href={`/${line}`}
        className={styles.logo}
        aria-label={`Nadeon Labs, ${line === "pet" ? "Pet" : "Human"} home`}
      >
        <BrandMark
          className="size-[30px]"
          tone={line === "pet" ? "current" : "gold"}
        />
        <span>
          Nadeon <span className="font-normal">Labs</span>
        </span>
      </Link>
      <Link href={`/${line}`} className={styles.exit} aria-label="Exit quiz">
        <X className="size-5" aria-hidden="true" />
      </Link>
      {children}
    </header>
  );
}
