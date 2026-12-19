"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

export function useProductPhotos<T extends HTMLElement>(images: string[]) {
  const ref = useRef<T>(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const count = images.length;
  useEffect(() => {
    const element = ref.current;
    if (!element || manual || count < 2) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const target = element.closest("a") ?? element;
    let visible = typeof IntersectionObserver === "undefined";
    let timer: number | undefined;
    function update() {
      window.clearInterval(timer);
      if (!visible || document.hidden || motion?.matches) return;
      timer = window.setInterval(() => {
        if (!target.matches(":focus-within")) setIndex((i) => (i + 1) % count);
      }, 3000);
    }
    const observer = visible
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          update();
        });
    observer?.observe(element);
    motion?.addEventListener?.("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer?.disconnect();
      window.clearInterval(timer);
      motion?.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [count, manual, images[0]]);
  function select(i: number) {
    setManual(true);
    setIndex(i);
  }
  return { ref, activeIndex: index % (count || 1), select };
}

export function ProductPhoto({
  images = [],
  src,
  alt,
  ...props
}: ImageProps & { images?: string[] }) {
  const { ref, activeIndex } = useProductPhotos<HTMLImageElement>(images);
  return (
    <Image {...props} ref={ref} src={images[activeIndex] || src} alt={alt} />
  );
}
