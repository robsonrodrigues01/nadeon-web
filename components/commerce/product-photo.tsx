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

export function useProductPhotos<T extends HTMLElement>(
  images: string[],
  shuffle = false
) {
  const ref = useRef<T>(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const count = images.length;
  const queue = useRef<number[]>([]);
  const last = useRef(0);
  const cover = images[0];
  useEffect(() => {
    last.current = 0;
    queue.current = Array.from({ length: count - 1 }, (_, i) => i + 1);
  }, [count, cover]);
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
    function advance() {
      if (target.matches(":focus-within")) return;
      if (!shuffle) {
        setIndex((i) => (i + 1) % count);
        return;
      }
      const remaining = queue.current;
      if (!remaining.length) {
        // Keep the previous photo out of the first draw of the new cycle.
        for (let i = 0; i < count; i++)
          if (i !== last.current) remaining.push(i);
        remaining.push(last.current);
      }
      const choices = remaining.length === count ? count - 1 : remaining.length;
      const [next] = remaining.splice(Math.floor(Math.random() * choices), 1);
      last.current = next;
      setIndex(next);
    }
    function update() {
      window.clearTimeout(timer);
      if (!visible || document.hidden || motion?.matches) return;
      timer = window.setTimeout(
        function tick() {
          advance();
          timer = window.setTimeout(tick, 3000);
        },
        shuffle ? 1500 + Math.random() * 1500 : 3000
      );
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
      window.clearTimeout(timer);
      motion?.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [count, manual, stopped, shuffle]);
  function select(i: number) {
    setManual(true);
    setIndex(i);
  }
  return { ref, activeIndex: index % (count || 1), select };
}

/**
 * Square photos fill the whole card; tall pack shots keep the whole product in
 * view with a margin. Decided from the loaded image, so no per-product data.
 */
function fillWhenSquare(img: HTMLImageElement | null) {
  if (!img?.naturalWidth) return;
  const square = Math.abs(img.naturalWidth / img.naturalHeight - 1) < 0.2;
  img.style.objectFit = square ? "cover" : "contain";
  img.style.padding = square ? "0" : "";
}

export function ProductPhoto({
  insetCover = false,
  images = [],
  src,
  alt,
  ...props
}: ImageProps & { images?: string[]; insetCover?: boolean }) {
  const { ref, activeIndex } = useProductPhotos<HTMLSpanElement>(images, true);
  const photo = (
    <SwipePhoto
      {...props}
      src={images[activeIndex] || src}
      alt={alt}
      inset={insetCover && activeIndex === 0}
      fitSquare={insetCover}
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
  fitSquare = false,
  ...props
}: ImageProps & { inset?: boolean; fitSquare?: boolean }) {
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
            ref={fitSquare ? fillWhenSquare : undefined}
            onLoad={
              fitSquare || (moving && !outgoing)
                ? (event) => {
                    if (fitSquare) fillWhenSquare(event.currentTarget);
                    if (!(moving && !outgoing)) return;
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
