"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * A line drawing of a box that closes as the section scrolls past: the two top flaps fold
 * down, then a strip of teal tape runs down the front. The markup is the closed box, so
 * reduced motion and no-script visitors see the finished, packed state.
 */
export function PackedBox({ className }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            // Closes while the box crosses the middle of the screen, as the section is being read.
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "top 25%", scrub: 0.5 },
          })
          .from("[data-flap='l']", { rotation: -125, svgOrigin: "16 40", ease: "power2.inOut", duration: 1 }, 0)
          .from("[data-flap='r']", { rotation: 125, svgOrigin: "104 40", ease: "power2.inOut", duration: 1 }, 0.25)
          .from("[data-tape]", { scaleY: 0, transformOrigin: "50% 0%", ease: "power3.out", duration: 0.8 }, 1.15);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      viewBox="0 0 120 100"
      aria-hidden
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Box body */}
      <rect x="16" y="40" width="88" height="54" rx="1.5" stroke="var(--color-ivory)" strokeOpacity="0.55" strokeWidth="1.5" />
      <line x1="16" y1="52" x2="104" y2="52" stroke="var(--color-ivory)" strokeOpacity="0.18" strokeWidth="1" />
      {/* Flaps, hinged at the top corners; closed they meet in the middle */}
      <line data-flap="l" x1="16" y1="40" x2="59" y2="40" stroke="var(--color-ivory)" strokeOpacity="0.85" strokeWidth="2" />
      <line data-flap="r" x1="104" y1="40" x2="61" y2="40" stroke="var(--color-ivory)" strokeOpacity="0.85" strokeWidth="2" />
      {/* Tape down the front */}
      <rect data-tape x="55" y="40" width="10" height="34" rx="1" fill="var(--color-teal)" />
    </svg>
  );
}
