"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useInView, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const MONO = "var(--font-mono)";
const FIELDS = [
  { label: "From", value: "Mysore", y: 132 },
  { label: "To", y: 162 },
  { label: "Contents", y: 192 },
  { label: "Weight", y: 222 },
];

/**
 * The Paperwork step, drawn instead of filmed: your address proof clips onto the customs
 * form, the form fills in line by line, it is stamped "Handled", and slides into the
 * parcel's document pouch. Same frame and controls as the filmed steps: plays while on
 * screen ("auto") or on hover ("hover"); a pause button is always there; under reduced
 * motion it shows the finished, stamped form until Play is pressed.
 */
export function PaperworkFilm({
  mode = "auto",
  label,
  className,
}: {
  mode?: "auto" | "hover";
  label: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const inView = useInView(root, { amount: 0.5 });
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);

  const wants = mode === "auto" ? !reduce || started : hover || started;
  const shouldPlay = inView && wants && !paused;
  const playing = shouldPlay;

  useGSAP(
    () => {
      const t = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6, defaults: { ease: "power3.out" } });
      t.set("[data-form], [data-card], [data-stamp]", { autoAlpha: 1 })
        .set("[data-pouch-flap]", { scaleY: 1 })
        .fromTo("[data-form]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 })
        .fromTo("[data-card]", { x: -120, rotation: -10 }, { x: 0, rotation: -4, duration: 0.7, transformOrigin: "50% 50%" }, "-=0.2")
        .fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.32, ease: "power2.inOut", transformOrigin: "0% 50%" })
        .fromTo(
          "[data-stamp]",
          { scale: 1.7, autoAlpha: 0, rotation: -14 },
          { scale: 1, autoAlpha: 1, rotation: -8, duration: 0.35, ease: "back.out(2.2)", transformOrigin: "50% 50%" },
          "+=0.2",
        )
        .addLabel("stamped")
        .to({}, { duration: 1.1 })
        .to("[data-doc]", { y: 92, scale: 0.42, duration: 0.8, ease: "power2.in", transformOrigin: "50% 100%" })
        .to("[data-doc]", { autoAlpha: 0, duration: 0.2 }, "-=0.15")
        .fromTo("[data-pouch-flap]", { scaleY: 1 }, { scaleY: -1, duration: 0.3, ease: "power2.inOut", transformOrigin: "50% 0%" })
        .to({}, { duration: 1 })
        .set("[data-doc]", { y: 0, scale: 1, autoAlpha: 1 });
      // At rest (before playing, and under reduced motion) it shows the finished, stamped form.
      t.seek("stamped");
      tl.current = t;
      return () => t.kill();
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (shouldPlay) t.play();
    else t.pause();
  }, [shouldPlay]);

  const toggle = () => {
    if (playing) setPaused(true);
    else {
      setPaused(false);
      setStarted(true);
    }
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={`${label}, animation`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={cn("relative isolate aspect-[5/4] w-full overflow-hidden rounded-[3px] bg-night-2", className)}
    >
      <svg viewBox="0 0 400 320" aria-hidden className="absolute inset-0 h-full w-full" fill="none">
        {/* Desk grid */}
        <g stroke="var(--color-ivory)" strokeOpacity="0.05">
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="320" />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} />
          ))}
        </g>

        {/* The parcel's document pouch, waiting at the bottom */}
        <g transform="translate(135 262)">
          <rect x="0" y="0" width="130" height="44" rx="3" fill="var(--color-night-3)" stroke="var(--color-teal)" strokeOpacity="0.6" />
          <rect data-pouch-flap x="0" y="0" width="130" height="14" rx="2" fill="var(--color-teal)" fillOpacity="0.25" stroke="var(--color-teal)" strokeOpacity="0.6" />
          <text x="65" y="34" textAnchor="middle" fill="var(--color-stone)" fontSize="9" fontFamily={MONO}>
            Documents enclosed
          </text>
        </g>

        {/* The paperwork */}
        <g data-doc>
          <g data-form>
            <rect x="110" y="56" width="200" height="190" rx="3" fill="var(--color-night)" stroke="var(--color-ivory)" strokeOpacity="0.55" />
            <text x="128" y="86" fill="var(--color-ivory)" fontSize="15" fontFamily="var(--font-display)">
              Customs declaration
            </text>
            <line x1="128" y1="100" x2="292" y2="100" stroke="var(--color-teal)" strokeOpacity="0.5" />
            {FIELDS.map((f) => (
              <g key={f.label}>
                <text x="128" y={f.y} fill="var(--color-stone)" fontSize="9" fontFamily={MONO}>
                  {f.label}
                </text>
                <line x1="186" y1={f.y + 2} x2="292" y2={f.y + 2} stroke="var(--color-ivory)" strokeOpacity="0.15" />
                <rect data-line x="186" y={f.y - 7} width={f.value ? 60 : 70 + (f.y % 3) * 12} height="6" rx="1" fill="var(--color-teal)" fillOpacity="0.7" />
              </g>
            ))}
          </g>

          {/* Your address proof, clipped on */}
          <g data-card>
            <rect x="34" y="150" width="92" height="58" rx="3" fill="var(--color-night-3)" stroke="var(--color-teal-light)" strokeOpacity="0.7" />
            <circle cx="54" cy="172" r="9" stroke="var(--color-ivory)" strokeOpacity="0.5" />
            <line x1="70" y1="168" x2="114" y2="168" stroke="var(--color-ivory)" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="178" x2="102" y2="178" stroke="var(--color-ivory)" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
            <text x="44" y="200" fill="var(--color-teal-light)" fontSize="8" fontFamily={MONO}>
              Address proof
            </text>
          </g>

          {/* The stamp */}
          <g transform="translate(248 214)">
            <g data-stamp>
              <rect x="-40" y="-14" width="80" height="28" rx="4" stroke="var(--color-teal)" strokeWidth="2" />
              <text x="0" y="5" textAnchor="middle" fill="var(--color-teal)" fontSize="13" fontFamily={MONO} fontWeight="600" letterSpacing="1">
                HANDLED
              </text>
            </g>
          </g>
        </g>
      </svg>

      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[3px] ring-1 ring-teal/25 ring-inset" />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${label} animation` : `Play ${label} animation`}
        className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full border border-ivory/30 bg-night/60 text-ivory backdrop-blur-sm transition-colors hover:border-teal hover:text-teal md:right-4 md:bottom-4"
      >
        {playing ? <Pause className="size-3.5" strokeWidth={1.75} /> : <Play className="size-3.5 translate-x-px" strokeWidth={1.75} />}
      </button>
    </div>
  );
}
