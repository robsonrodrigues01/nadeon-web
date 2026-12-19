import React from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "human" | "pet";
  className?: string;
  size?: "sm" | "md";
}

export function Logo({ variant = "human", className, size = "md" }: LogoProps) {
  const isPet = variant === "pet";
  const homeHref = isPet ? "/pet" : "/human";

  return (
    <Link
      href={homeHref}
      aria-label={`Nadeon Labs ${isPet ? "Pet" : "Human"} Home`}
      className={cn(
        "inline-flex items-center gap-2 group transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm min-h-11 min-w-11 py-1",
        className
      )}
    >
      <BrandMark
        tone={isPet ? "current" : "gold"}
        className={cn("text-fg", size === "sm" ? "size-6" : "size-[30px]")}
      />
      <span
        className={cn(
          "font-archivo font-extrabold [font-stretch:125%] tracking-tight whitespace-nowrap",
          size === "sm"
            ? "text-sm"
            : "text-[13px] max-[360px]:hidden min-[390px]:text-[15px] sm:text-lg",
          isPet ? "text-fg" : "bg-gradient-gold bg-clip-text text-transparent"
        )}
      >
        Nadeon <span className="font-normal">Labs</span>
      </span>
    </Link>
  );
}
