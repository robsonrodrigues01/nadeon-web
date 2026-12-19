"use client";

import React from "react";
import { SwipePhoto, useProductPhotos } from "./product-photo";
import Image from "next/image";
import type { Product } from "@/lib/contracts/catalog";

export interface ProductGalleryProps {
  product: Product;
  badge?: string;
  className?: string;
}

const PLACEHOLDER = "/renders/placeholder.svg";
const PANEL_ID = "product-gallery-panel";

/** Every photo of the product, in catalog order. The first one is also the catalog photo. */
export function ProductGallery({
  product,
  badge,
  className = "",
}: ProductGalleryProps) {
  const images = product.images.length > 0 ? product.images : [PLACEHOLDER];
  const { ref, activeIndex, select } = useProductPhotos<HTMLElement>(images);
  const altFor = (index: number) =>
    product.imageAlts?.[index] ||
    `${product.name}, photo ${index + 1} of ${images.length}`;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (activeIndex + step + images.length) % images.length;
    select(next);
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  };

  return (
    <section
      ref={ref}
      aria-label="Product image gallery"
      className={`flex min-w-0 flex-col gap-4 ${className}`}
    >
      <div
        id={PANEL_ID}
        role={images.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={
          images.length > 1 ? `product-gallery-tab-${activeIndex}` : undefined
        }
        className="relative aspect-square w-full overflow-hidden rounded-card border border-border bg-bg-elevated shadow-card"
      >
        <SwipePhoto
          src={images[activeIndex]}
          alt={altFor(activeIndex)}
          fill
          sizes="(min-width: 1280px) 576px, (min-width: 1024px) calc(58.333vw - 171.333px), (min-width: 640px) calc(100vw - 128px), calc(100vw - 96px)"
          preload={activeIndex === 0}
          className="object-contain"
        />
        {badge && activeIndex === 0 && (
          <span className="absolute left-4 top-4 z-10 inline-flex items-center rounded-pill bg-fg px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-bg">
            {badge}
          </span>
        )}
        {images.length > 1 && (
          <span
            aria-live="off"
            className="absolute bottom-4 right-4 z-10 rounded-pill border border-border bg-bg px-3 py-1 text-xs font-bold text-fg"
          >
            {activeIndex + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div
          role="tablist"
          aria-label="Product photos"
          onKeyDown={handleKeyDown}
          className="grid grid-cols-4 gap-2 sm:grid-cols-8"
        >
          {images.map((src, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={`${index}-${src}`}
                id={`product-gallery-tab-${index}`}
                type="button"
                role="tab"
                aria-label={altFor(index)}
                aria-selected={isSelected}
                aria-controls={PANEL_ID}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => select(index)}
                className={`relative aspect-square min-h-11 overflow-hidden rounded-field border-2 bg-bg-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isSelected
                    ? "border-accent"
                    : "border-border hover:border-fg/40"
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 80px, 25vw"
                  className="object-contain"
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
