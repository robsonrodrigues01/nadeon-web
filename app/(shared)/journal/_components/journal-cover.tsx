"use client";

import Image from "next/image";

const covers = new Map([
  [
    "nmn-vs-nad-what-is-the-difference",
    {
      src: "/journal/nmn-nad.svg",
      alt: "Two overlapping gold rings labeled NMN and NAD+",
    },
  ],
  [
    "why-nad-declines-in-senior-dogs-and-what-you-can-do",
    {
      src: "/journal/senior-dogs.webp",
      alt: "Woman petting a black senior dog with a gray muzzle",
    },
  ],
]);

export function JournalCover({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const cover = covers.get(slug);
  if (!cover) return null;
  return (
    <Image
      key={slug}
      src={cover.src}
      alt={cover.alt}
      width={960}
      height={540}
      sizes="(max-width: 1024px) 100vw, 960px"
      className={`aspect-video w-full rounded-card object-cover ${className ?? ""}`}
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
    />
  );
}
