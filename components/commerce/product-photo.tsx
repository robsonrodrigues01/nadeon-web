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
  const { ref, activeIndex } = useProductPhotos<HTMLSpanElement>(images);
  const photo = (
    <SwipePhoto
      {...props}
      src={images[activeIndex] || src}
      alt={alt}
      inset={insetCover && activeIndex === 0}
    />
  );
  return (
    <span
      ref={ref}
      className={
        props.fill
          ? "relative block size-full overflow-hidden"
          : `relative block overflow-hidden ${props.className ?? ""}`
      }
    >
      {photo}
    </span>
  );
}

export function SwipePhoto({
  src,
  alt,
  inset = false,
  ...props
}: ImageProps & { inset?: boolean }) {
  const [shown, setShown] = useState({ src, inset });
  const [ready, setReady] = useState<ImageProps["src"] | null>(null);
  const moving = shown.src !== src;
  const next = { src, inset };
  const slides = moving ? [shown, next] : [next];
  return (
    <>
      {slides.map((slide, i) => {
        const outgoing = moving && i === 0;
        const loading =
          moving && !outgoing && !props.preload ? "eager" : props.loading;
        const offset = i - (moving && ready === src ? 1 : 0);
        return (
          <Image
            key={typeof slide.src === "string" ? slide.src : i}
            {...props}
            loading={loading}
            aria-hidden={outgoing || undefined}
            fill={props.fill}
            width={props.width}
            height={props.height}
            sizes={props.sizes}
            className={`${props.fill ? props.className : "absolute inset-0 size-full object-contain"} ${slide.inset ? "p-4 sm:p-8" : ""} ${moving && ready === src ? "transition-transform duration-500 ease-in-out" : ""}`}
            style={{ transform: `translateX(${offset * 100}%)` }}
            src={slide.src}
            alt={outgoing ? "" : alt}
            onLoad={
              moving && !outgoing
                ? () => {
                    if (
                      window.matchMedia?.("(prefers-reduced-motion: reduce)")
                        ?.matches
                    )
                      setShown(next);
                    else setReady(src);
                  }
                : undefined
            }
            onTransitionEnd={
              moving && !outgoing
                ? () => {
                    setShown(next);
                    setReady(null);
                  }
                : undefined
            }
          />
        );
      })}
    </>
  );
}
