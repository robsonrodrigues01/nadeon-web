"use client";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  type TouchEvent,
} from "react";
import { Pause, Play } from "lucide-react";

export function useHeroSwipe(total: number) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const outgoing = useRef<HTMLElement | null>(null);
  const direction = useRef(1);
  const reduced = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  function move(delta: number) {
    const next = (current + delta + total) % total;
    if (next === current) return;
    const slide = root.current?.querySelector<HTMLElement>(
      '[aria-roledescription="slide"]'
    );
    if (slide && typeof slide.animate === "function" && !reduced()) {
      const copy = slide.cloneNode(true) as HTMLElement;
      copy.inert = true;
      copy.setAttribute("aria-hidden", "true");
      copy.removeAttribute("aria-roledescription");
      const box = slide.getBoundingClientRect();
      const parent = root.current!.getBoundingClientRect();
      Object.assign(copy.style, {
        position: "absolute",
        left: box.left - parent.left + "px",
        top: box.top - parent.top + "px",
        width: box.width + "px",
        pointerEvents: "none",
      });
      outgoing.current = copy;
      direction.current = Math.sign(delta);
    }
    setCurrent(next);
  }
  useLayoutEffect(() => {
    const copy = outgoing.current;
    const slide = root.current?.querySelector<HTMLElement>(
      '[aria-roledescription="slide"]'
    );
    if (!copy || !slide) return;
    outgoing.current = null;
    const distance = direction.current * root.current!.clientWidth;
    root.current!.append(copy);
    const timing = { duration: 500, easing: "ease-in-out" };
    const shift = (x: number) => ({ transform: `translateX(${x}px)` });
    const leaving = copy.animate([shift(0), shift(-distance)], timing);
    const arriving = slide.animate([shift(distance), shift(0)], timing);
    leaving.onfinish = () => copy.remove();
    return () => {
      copy.remove();
      leaving.cancel();
      arriving.cancel();
    };
  }, [current]);
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      const el = root.current;
      if (
        !el ||
        document.hidden ||
        reduced() ||
        el.querySelector('[aria-roledescription="slide"] :focus')
      )
        return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top < window.innerHeight) move(1);
    }, 3000);
    return () => window.clearInterval(timer);
  });
  const touch = {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0];
      start.current =
        e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd(e: TouchEvent) {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const t = e.changedTouches[0];
      const dx = from.x - t.clientX;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(from.y - t.clientY))
        move(Math.sign(dx));
    },
  };
  const playback = (
    <button
      type="button"
      aria-label={paused ? "Play slideshow" : "Pause slideshow"}
      className="absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full border border-border bg-bg-elevated text-fg focus-visible:outline-2 focus-visible:outline-accent motion-reduce:hidden"
      onClick={() => setPaused(!paused)}
    >
      {paused ? (
        <Play size={16} aria-hidden />
      ) : (
        <Pause size={16} aria-hidden />
      )}
    </button>
  );
  return { root, touch, playback, current, move };
}
