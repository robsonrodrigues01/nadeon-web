"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

let paused = false;
let galleries = 0;
const listeners = new Set<() => void>();
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
function toggle() {
  paused = !paused;
  listeners.forEach((callback) => callback());
}
export function PhotoPlayback() {
  const stopped = useSyncExternalStore(
    subscribe,
    () => paused,
    () => false
  );
  const available = useSyncExternalStore(
    subscribe,
    () => galleries > 0,
    () => false
  );
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      className="motion-reduce:hidden min-h-11 px-2 underline underline-offset-2 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent"
    >
      {stopped ? "Resume" : "Pause"} product photos
    </button>
  );
}

export function useProductPhotos<T extends HTMLElement>(images: string[]) {
  const ref = useRef<T>(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const count = images.length;
  const stopped = useSyncExternalStore(
    subscribe,
    () => paused,
    () => false
  );
  useEffect(() => {
    if (count < 2) return;
    galleries++;
    listeners.forEach((callback) => callback());
    return () => {
      galleries--;
      listeners.forEach((callback) => callback());
    };
  }, [count]);
  useEffect(() => {
    const element = ref.current;
    if (!element || stopped || manual || count < 2) return;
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
  }, [count, manual, stopped]);
  function select(i: number) {
    setManual(true);
    setIndex(i);
  }
  return { ref, activeIndex: index % (count || 1), select };
}

export function ProductPhoto({
  insetCover = false,
  images = [],
  src,
  alt,
  ...props
}: ImageProps & { images?: string[]; insetCover?: boolean }) {
  const { ref, activeIndex } = useProductPhotos<HTMLImageElement>(images);
  return (
    <Image
      {...props}
      className={
        insetCover && activeIndex === 0
          ? `${props.className ?? ""} p-4 sm:p-8`
          : props.className
      }
      ref={ref}
      fill={props.fill}
      width={props.width}
      height={props.height}
      sizes={props.sizes}
      src={images[activeIndex] || src}
      alt={alt}
    />
  );
}
