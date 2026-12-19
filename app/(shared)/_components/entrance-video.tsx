"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function EntranceVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || !window.matchMedia) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) video.pause();
      else video.play().catch(() => setPlaying(false));
    };
    const portrait = window.matchMedia("(orientation: portrait)");
    const selectVideo = () => {
      const paused = video.hasAttribute("src") && video.paused;
      const base = portrait.matches
        ? "/videos/entrance-mobile"
        : "/videos/entrance";
      video.poster = base + ".jpg";
      video.src = base + ".mp4";
      if (!paused) sync();
    };
    selectVideo();
    portrait.addEventListener("change", selectVideo);
    motion.addEventListener("change", sync);
    return () => {
      portrait.removeEventListener("change", selectVideo);
      motion.removeEventListener("change", sync);
    };
  }, []);

  const Icon = playing ? Pause : Play;
  return (
    <>
      <video
        ref={ref}
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover brightness-[0.46] pointer-events-none"
        preload="none"
        muted
        loop
        playsInline
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        aria-label={
          playing ? "Pause background video" : "Play background video"
        }
        className="absolute top-6 right-4 lg:top-10 lg:right-10 z-20 grid size-11 place-items-center rounded-full bg-fg text-bg focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => {
          if (playing) ref.current?.pause();
          else ref.current?.play().catch(() => setPlaying(false));
        }}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </>
  );
}
