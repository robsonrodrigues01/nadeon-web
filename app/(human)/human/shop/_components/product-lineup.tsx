import React from "react";
import { ProductPhoto } from "@/components/commerce/product-photo";
import type { Product } from "@/lib/contracts/catalog";

export function hasPackPhoto(p: Product) {
  return Boolean(
    p.images[0]?.trim() && p.images[0] !== "/renders/placeholder.svg"
  );
}

export function ProductLineup({ products }: { products: Product[] }) {
  const packs = products.filter(hasPackPhoto);
  if (!packs.length) return null;
  return (
    <div className="flex w-full max-w-lg items-end justify-center gap-2 self-center lg:w-5/12 lg:shrink-0">
      {packs.map((product) => (
        <ProductPhoto
          key={product.slug}
          src={product.images[0]}
          alt={product.imageAlts?.[0] || product.name}
          width={320}
          height={320}
          loading="eager"
          sizes={packs.length < 3 ? "168px" : "(min-width: 640px) 168px, 30vw"}
          className="aspect-square w-full min-w-0 max-w-42"
        />
      ))}
    </div>
  );
}

export function selectHumanPacks(products: Product[]) {
  return ["Capsules", "Powders", "Tinctures"].flatMap((format) => {
    const options = products.filter(
      (p) => p.format === format && hasPackPhoto(p)
    );
    const pack = options.find((p) => p.slug === "biohack-powder") ?? options[0];
    return pack ? [pack] : [];
  });
}
