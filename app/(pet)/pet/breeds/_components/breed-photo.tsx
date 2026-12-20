import React from "react";
import Image from "next/image";

const photos = new Map([
  [
    "labrador-retriever",
    {
      alt: "Yellow Labrador Retriever standing in tall grass",
      credit: "Labrador on Quantock by IDS.photos",
      source:
        "https://commons.wikimedia.org/wiki/File:Labrador_on_Quantock_(2175262184).jpg",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    },
  ],
]);

export function BreedPhoto({ slug, sizes }: { slug: string; sizes: string }) {
  const photo = photos.get(slug);
  if (!photo) return null;
  return (
    <figure>
      <Image
        src={`/breeds/${slug}.webp`}
        alt={photo.alt}
        width={1200}
        height={900}
        sizes={sizes}
        className="w-full aspect-[4/3] object-cover"
      />
      <figcaption className="flex flex-wrap items-center gap-x-2 px-3 text-xs text-fg-muted">
        <a
          className="inline-flex items-center underline min-h-11"
          href={photo.source}
        >
          {photo.credit}
        </a>
        <a
          className="inline-flex items-center underline min-h-11"
          href={photo.licenseUrl}
        >
          {photo.license} (cropped)
        </a>
      </figcaption>
    </figure>
  );
}
