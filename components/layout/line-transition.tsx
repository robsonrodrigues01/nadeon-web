"use client";

import { useEffect } from "react";

let arrived: (() => void) | null = null;
let replaying = false;

/** Crossfades the whole page when a link switches between Human and Pet. */
export function LineTransition({ line }: { line: "human" | "pet" }) {
  useEffect(() => {
    arrived?.();
    const target = line === "human" ? "/pet" : "/human";
    function onClick(event: MouseEvent) {
      const link = (event.target as Element).closest<HTMLElement>("a");
      if (
        replaying ||
        link?.getAttribute("href") !== target ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            // The page is frozen while this waits, so a slow load skips the fade.
            const timer = window.setTimeout(done, 1000);
            function done() {
              window.clearTimeout(timer);
              arrived = null;
              resolve();
            }
            arrived = done;
            replaying = true;
            link.click();
            replaying = false;
          })
      );
    }
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [line]);
  return null;
}
