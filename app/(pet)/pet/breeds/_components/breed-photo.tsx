"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const photos = new Map([
  [
    "labrador-retriever",
    {
      width: 1200,
      alt: "Yellow Labrador Retriever standing in tall grass",
      credit: "Labrador on Quantock by IDS.photos",
      source:
        "https://commons.wikimedia.org/wiki/File:Labrador_on_Quantock_(2175262184).jpg",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    },
  ],
  [
    "golden-retriever",
    {
      alt: "Golden Retriever on frosty grass",
      credit: "Janneke Vreugdenhil / Anka Friedrich",
      source:
        "https://commons.wikimedia.org/wiki/File:Golden_Retriever_Dukedestiny01_drvd.jpg",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
      width: 652,
    },
  ],
  [
    "german-shepherd",
    {
      alt: "German Shepherd standing by the surf",
      credit: "gomagoti",
      source:
        "https://commons.wikimedia.org/wiki/File:German_Shepherd_-_DSC_0346_%2810096362833%29.jpg",
      license: "CC BY-SA 2.5",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5/",
      width: 576,
    },
  ],
  [
    "french-bulldog",
    {
      alt: "Brindle French Bulldog on grass",
      credit: "Ildar Sagdejev",
      source:
        "https://commons.wikimedia.org/wiki/File:2008-07-28_Dog_at_Frolick_Field.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      width: 1064,
    },
  ],
  [
    "dachshund",
    {
      alt: "Short-haired brown Dachshund on a lawn",
      credit: "Katemil94",
      source:
        "https://commons.wikimedia.org/wiki/File:%EB%8B%A5%EC%8A%A4%ED%9B%88%ED%8A%B8%28%EB%8B%A8%EB%AA%A8%EC%A2%85%29_%28Dachshund_%28Short%29%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      width: 988,
    },
  ],
]);

export function BreedPhoto({ slug, sizes }: { slug: string; sizes: string }) {
  const photo = photos.get(slug);
  const [failed, setFailed] = React.useState<string>();
  if (!photo || failed === slug) return null;
  return (
    <figure>
      <Image
        onError={() => setFailed(slug)}
        src={`/breeds/${slug}.webp`}
        alt={photo.alt}
        width={photo.width}
        height={(photo.width * 3) / 4}
        sizes={sizes}
        className="w-full aspect-[4/3] object-cover"
      />
      <figcaption className="flex flex-wrap items-center gap-x-2 wrap-anywhere text-xs text-fg-muted">
        <Link
          className="inline-flex items-center underline min-h-11"
          href={photo.source}
        >
          {photo.credit}
        </Link>
        <Link
          className="inline-flex items-center underline min-h-11"
          href={photo.licenseUrl}
        >
          {photo.license} (cropped)
        </Link>
      </figcaption>
    </figure>
  );
}
