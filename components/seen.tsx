"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

/** Sets `data-seen` once most of the element is on screen, to start CSS motion. */
export function Seen(props: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        ref.current?.setAttribute("data-seen", "");
        observer.disconnect();
      },
      { threshold: 0.6 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} {...props} />;
}
