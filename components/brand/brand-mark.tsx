import Image from "next/image";
import { cn } from "@/lib/utils";

export interface BrandMarkProps {
  /** "gold" is the original artwork; "current" prints it in the text color. */
  tone?: "gold" | "current";
  className?: string;
}

const MARK_SRC = "/brand/nadeon-mark.svg";

/** Official Nadeon symbol. Decorative: the name always sits next to it. */
export function BrandMark({ tone = "gold", className }: BrandMarkProps) {
  if (tone === "current") {
    return (
      <span
        aria-hidden="true"
        data-brand-mark="current"
        className={cn(
          "inline-block shrink-0 bg-current forced-color-adjust-none forced-colors:bg-[CanvasText] [mask-image:url(/brand/nadeon-mark.svg)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]",
          className
        )}
      />
    );
  }

  return (
    <Image
      src={MARK_SRC}
      alt=""
      width={30}
      height={30}
      sizes="72px"
      unoptimized
      data-brand-mark="gold"
      className={cn("shrink-0", className)}
    />
  );
}
