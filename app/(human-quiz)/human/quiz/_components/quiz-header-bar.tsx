import type { ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import styles from "./human-quiz.module.css";

export function QuizHeaderBar({
  className = "",
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`${styles.header} ${className}`}>
      <Link
        href="/human"
        className={styles.logo}
        aria-label="Nadeon Labs, Human home"
      >
        <BrandMark />
        <span>
          Nadeon <span className="font-normal">Labs</span>
        </span>
      </Link>
      <Link href="/human" className={styles.exit} aria-label="Exit quiz">
        <X className="size-5" aria-hidden="true" />
      </Link>
      {children}
    </header>
  );
}
