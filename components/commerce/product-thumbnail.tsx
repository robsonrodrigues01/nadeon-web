"use client";
import { useState } from "react";
import Image, { type ImageProps } from "next/image";

export function ProductThumbnail({ src }: { src?: string }) {
  if (!src || src === "/renders/placeholder.svg") return null;
  return (
    <PackImage
      sizes="(min-width: 1024px) 112px, 80px"
      src={src}
      alt=""
      width={112}
      height={112}
      className="mx-auto size-20 shrink-0 rounded-card object-contain lg:size-28"
    />
  );
}

export function PackImage({
  src,
  alt,
  width,
  height,
  sizes,
  className,
}: ImageProps) {
  const [failed, setFailed] = useState<ImageProps["src"]>();
  if (failed === src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      onError={() => setFailed(src)}
    />
  );
}
