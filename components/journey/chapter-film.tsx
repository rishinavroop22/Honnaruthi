"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import type { ChapterId } from "@/lib/journey/chapters";
import { FOOTAGE } from "@/lib/journey/footage";
import { cn } from "@/lib/utils";
import { PaperworkFilm } from "@/components/journey/paperwork-film";

/**
 * Real footage for one Journey step. Its clips play silently one after another
 * (crossfading), only while the film is on screen.
 * - mode "auto": plays when in view (the slide story).
 * - mode "hover": shows a still until hovered or focused (homepage cards).
 * Reduced motion: never starts by itself; a Play button starts it.
 * A pause button is always available (WCAG 2.2.2).
 */
/** One Journey step's visual: real footage, or for Paperwork (hard to film) a drawn animation. */
export function ChapterFilm(props: {
  id: ChapterId;
  mode?: "auto" | "hover";
  label: string;
  className?: string;
}) {
  if (props.id === "paperwork") return <PaperworkFilm mode={props.mode} label={props.label} className={props.className} />;
  return <FootageFilm {...props} />;
}

function FootageFilm({
  id,
  mode = "auto",
  label,
  className,
}: {
  id: ChapterId;
  mode?: "auto" | "hover";
  /** Accessible name, e.g. "Packing a parcel". */
  label: string;
  className?: string;
}) {
  const clips = FOOTAGE[id];
  const root = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const inView = useInView(root, { amount: 0.5 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false); // the visitor pressed pause
  const [started, setStarted] = useState(false); // the visitor pressed play
  const [playing, setPlaying] = useState(false);

  const wants = mode === "auto" ? !reduce || started : hover || started;
  const shouldPlay = inView && wants && !paused;

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (v && i !== active) v.pause();
    });
    const v = videos.current[active];
    if (!v) return;
    if (shouldPlay) void v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay, active]);

  const onEnded = (i: number) => {
    if (clips.length < 2) return;
    const next = (i + 1) % clips.length;
    const v = videos.current[next];
    if (v) v.currentTime = 0;
    setActive(next);
  };

  const toggle = () => {
    if (playing) {
      setPaused(true);
    } else {
      setPaused(false);
      setStarted(true);
    }
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={`${label}, video`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={cn("relative isolate aspect-[5/4] w-full overflow-hidden rounded-[3px] bg-night-2", className)}
    >
      {clips.map((c, i) => (
        <video
          key={c.src}
          ref={(el) => {
            videos.current[i] = el;
          }}
          src={`${c.src}#t=0.1`}
          muted
          playsInline
          preload="metadata"
          loop={clips.length === 1}
          onEnded={() => onEnded(i)}
          onPlay={() => i === active && setPlaying(true)}
          onPause={() => i === active && setPlaying(false)}
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full object-cover [filter:saturate(0.78)_contrast(1.06)_brightness(0.84)_sepia(0.12)] transition-opacity duration-700 motion-reduce:transition-none",
            i === active ? "opacity-100" : "opacity-0",
          )}
        />
      ))}

      {/* Grade and frame */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/75 via-night/5 to-night/20" />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[3px] ring-1 ring-teal/25 ring-inset" />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${label} video` : `Play ${label} video`}
        className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full border border-ivory/30 bg-night/60 text-ivory backdrop-blur-sm transition-colors hover:border-teal hover:text-teal md:right-4 md:bottom-4"
      >
        {playing ? <Pause className="size-3.5" strokeWidth={1.75} /> : <Play className="size-3.5 translate-x-px" strokeWidth={1.75} />}
      </button>
    </div>
  );
}
