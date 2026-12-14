"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MotionConfig, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CHAPTERS } from "@/lib/journey/chapters";
import { WhatsAppQuote } from "@/components/whatsapp";
import { ChapterFilm } from "@/components/journey/chapter-film";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Desktop with motion: the page scroll drives the slides (GSAP pin). Otherwise: a native swipe strip. */
const PINNED = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const N = CHAPTERS.length + 1; // intro slide + one per chapter
const pad = (n: number) => String(n).padStart(2, "0");
const ease = [0.22, 1, 0.36, 1] as const;

/** null until hydrated, so effects never act on the server's guess. */
function useMedia(query: string): boolean | null {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null,
  );
}

function hashIndex() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const i = CHAPTERS.findIndex((c) => c.id === id);
  return i >= 0 ? i + 1 : -1;
}

/**
 * Run once the page has settled: after the router's own scroll on arrival and after the
 * previous page's pins are gone. Returns a cancel function.
 */
function afterSettle(fn: () => void) {
  let timer = 0;
  const raf = requestAnimationFrame(() => {
    timer = window.setTimeout(fn, 120);
  });
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
  };
}

const VISUAL = "aspect-auto h-[34svh] md:h-[44svh] lg:h-[62svh]";

/** Opening frames for the intro slide: still images from three steps' footage. */
const INTRO_STILLS = [
  { src: "/journey/pickup.mp4#t=7", label: "Pickup", step: 3 },
  { src: "/journey/pack-2.mp4#t=3", label: "Packing", step: 3 },
  { src: "/journey/load-2.mp4#t=6", label: "To the airport", step: 5 },
];

/**
 * The Journey as a slide story: an intro slide, then one slide per chapter.
 * GSAP moves the track (scroll-linked); Motion only animates things inside each slide.
 */
export function JourneyStory() {
  const stage = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const jumped = useRef(false);
  const pinned = useMedia(PINNED);
  const reduce = useMedia(REDUCED);
  const [index, setIndex] = useState(0);

  const positionFor = (i: number) => {
    const t = trigger.current;
    return t ? t.start + ((t.end - t.start) * i) / (N - 1) : 0;
  };

  const goTo = (target: number) => {
    const i = Math.max(0, Math.min(N - 1, target));
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (pinned && trigger.current) {
      window.scrollTo({ top: positionFor(i), behavior });
    } else {
      const el = scroller.current;
      el?.scrollTo({ left: i * el.clientWidth, behavior });
    }
  };

  // Pinned mode: vertical scroll slides the track sideways, snapping one slide at a time.
  useGSAP(
    () => {
      if (!pinned) return;
      const tween = gsap.to(track.current, {
        x: () => -(track.current!.scrollWidth - scroller.current!.clientWidth),
        ease: "none",
        scrollTrigger: {
          trigger: stage.current,
          start: "top top",
          end: () => `+=${scroller.current!.clientWidth * (N - 1) * 0.8}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          snap: { snapTo: 1 / (N - 1), inertia: false, duration: { min: 0.25, max: 0.6 }, delay: 0.05, ease: "power2.inOut" },
          onUpdate: (self) => {
            const i = Math.round(self.progress * (N - 1));
            setIndex((p) => (p === i ? p : i));
          },
        },
      });
      trigger.current = tween.scrollTrigger ?? null;

      const cancel = !jumped.current
        ? afterSettle(() => {
            const i = hashIndex();
            if (i > 0) {
              ScrollTrigger.refresh();
              window.scrollTo(0, positionFor(i));
            }
            jumped.current = true;
          })
        : undefined;
      return () => {
        cancel?.();
        trigger.current = null;
      };
    },
    { dependencies: [pinned], scope: stage, revertOnUpdate: true },
  );

  // Swipe mode: read the current slide from the strip's scroll position.
  useEffect(() => {
    if (pinned !== false) return;
    const el = scroller.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(el.scrollLeft / el.clientWidth);
        setIndex((p) => (p === i ? p : i));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const cancel = !jumped.current
      ? afterSettle(() => {
          const i = hashIndex();
          if (i > 0) {
            el.scrollLeft = i * el.clientWidth;
            stage.current?.scrollIntoView({ block: "start" });
          }
          jumped.current = true;
        })
      : undefined;
    return () => {
      cancel?.();
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pinned]);

  // Keep the address in step with the slide, so a step can be shared.
  useEffect(() => {
    if (!jumped.current) return;
    const id = index > 0 ? CHAPTERS[index - 1].id : null;
    const url = id ? `#${id}` : window.location.pathname + window.location.search;
    window.history.replaceState(window.history.state, "", url);
  }, [index]);

  // Left/right arrow keys while the story fills the screen.
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyRef.current = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      const r = stage.current?.getBoundingClientRect();
      if (!r || r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      e.preventDefault();
      goTo(index + (e.key === "ArrowRight" ? 1 : -1));
    };
  });
  const hashRef = useRef<() => void>(() => {});
  useEffect(() => {
    hashRef.current = () => {
      const i = hashIndex();
      if (i > 0) goTo(i);
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    // A step link clicked while already on this page (our own replaceState fires no hashchange).
    const onHash = () => hashRef.current();
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const current = index > 0 ? CHAPTERS[index - 1] : null;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={stage}
        aria-roledescription="carousel"
        aria-label="How it works, step by step"
        className="relative flex h-svh min-h-[600px] flex-col overflow-hidden bg-night"
      >
        <div
          ref={scroller}
          className={cn(
            "min-h-0 flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            pinned ? "overflow-hidden" : "snap-x snap-mandatory overflow-x-auto overscroll-x-contain",
          )}
        >
          <ol ref={track} className="flex h-full will-change-transform">
            {/* Intro slide */}
            <li aria-roledescription="slide" aria-label={`Introduction`} className="h-full w-full shrink-0 snap-start snap-always overflow-hidden">
              <div className="mx-auto grid h-full max-w-[1360px] content-center gap-8 px-5 py-6 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-16">
                <motion.div
                  className="lg:col-span-5"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease }}
                >
                  <p className="font-mono text-[13px] text-teal">How it works · {CHAPTERS.length} steps</p>
                  <h1 className="mt-5 font-display text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.95] font-medium tracking-[-0.025em]">
                    Follow your <em className="font-normal text-teal">parcel.</em>
                  </h1>
                  <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-ivory/75 md:text-lg">
                    From the moment you book to the moment the box is opened abroad, this is what happens to it.
                  </p>
                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="mt-8 inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-colors hover:bg-teal-light"
                  >
                    Begin the journey <ArrowRight className="size-4" strokeWidth={1.75} />
                  </button>
                </motion.div>
                <div className="lg:col-span-7">
                  <div aria-hidden className={cn("grid grid-cols-3 gap-2 md:gap-3", VISUAL)}>
                    {INTRO_STILLS.map((still, i) => (
                      <motion.div
                        key={still.src}
                        className={cn("relative overflow-hidden rounded-[3px] ring-1 ring-teal/25", i === 1 ? "mt-0" : "mt-[12%] mb-[-12%]")}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, ease, delay: 0.15 + i * 0.12 }}
                      >
                        <video
                          src={still.src}
                          muted
                          playsInline
                          preload="metadata"
                          tabIndex={-1}
                          className="absolute inset-0 h-full w-full object-cover [filter:saturate(0.78)_contrast(1.06)_brightness(0.8)_sepia(0.12)]"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 font-mono text-[11px] text-ivory/80">
                          {pad(still.step)} · {still.label}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </li>

            {CHAPTERS.map((chapter, i) => {
              const last = i === CHAPTERS.length - 1;
              return (
                <li
                  key={chapter.id}
                  data-chapter={chapter.id}
                  aria-roledescription="slide"
                  aria-label={`Step ${i + 1} of ${CHAPTERS.length}: ${chapter.label}`}
                  className="h-full w-full shrink-0 snap-start snap-always overflow-hidden"
                >
                  <div className="mx-auto grid h-full max-w-[1360px] content-center gap-6 px-5 py-6 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-16">
                    <motion.div
                      className="lg:col-span-5"
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.8, ease, delay: 0.1 }}
                    >
                      <p className="flex items-baseline gap-4">
                        <span className="font-display text-4xl leading-none text-teal italic md:text-5xl">{pad(i + 1)}</span>
                        <span className="font-mono text-[13px] text-stone">{chapter.label}</span>
                      </p>
                      <h2 className="mt-4 font-display text-[clamp(1.875rem,4vw,3.5rem)] leading-[1.02] font-medium tracking-[-0.02em] md:mt-6">
                        {chapter.title}
                      </h2>
                      <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-ivory/75 md:mt-5 md:text-lg">{chapter.body}</p>
                      {last && (
                        <WhatsAppQuote className="mt-6" />
                      )}
                    </motion.div>
                    <div className="lg:col-span-7">
                      <ChapterFilm id={chapter.id} label={chapter.label} className={VISUAL} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Controls */}
        <div className="shrink-0 border-t border-ivory/10">
          <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-4 px-5 md:h-20 md:gap-6 md:px-8">
            <p aria-live="polite" className="w-24 shrink-0 font-mono text-[12px] text-stone md:w-40">
              {current ? (
                <>
                  <span className="text-teal">{pad(index)}</span> / {pad(CHAPTERS.length)}
                  <span className="hidden md:inline"> · {current.label}</span>
                </>
              ) : (
                "Start"
              )}
            </p>
            <ol aria-label="Steps" className="flex flex-1 items-center gap-1 md:gap-1.5">
              {CHAPTERS.map((c, i) => (
                <li key={c.id} className="flex-1">
                  <button
                    type="button"
                    onClick={() => goTo(i + 1)}
                    aria-label={`Step ${i + 1}: ${c.label}`}
                    aria-current={index === i + 1 ? "step" : undefined}
                    className="flex h-8 w-full items-center"
                  >
                    <span className="relative h-0.5 w-full overflow-hidden bg-ivory/15">
                      <span
                        className={cn(
                          "absolute inset-0 origin-left bg-teal transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          i + 1 <= index ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                aria-label="Previous step"
                className="flex size-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:border-teal hover:text-teal disabled:opacity-30 disabled:hover:border-ivory/20 disabled:hover:text-ivory"
              >
                <ArrowLeft className="size-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                disabled={index === N - 1}
                aria-label="Next step"
                className="flex size-11 items-center justify-center rounded-full border border-teal/70 text-teal transition-colors hover:bg-teal hover:text-night disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-teal"
              >
                <ArrowRight className="size-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
