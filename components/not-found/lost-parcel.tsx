"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/**
 * A parcel rolls along the route, takes the wrong branch at the fork, stops and looks
 * around (a question mark appears), then starts again. GSAP timeline on repeat; transform
 * and opacity only. The markup is the final pose, so reduced motion shows it lost and still.
 */
export function LostParcel({ className }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, defaults: { ease: "none" } });
        tl.set("[data-q]", { autoAlpha: 0, y: 6 })
          .fromTo("[data-box]", { x: -190, y: -46, rotation: 0 }, { x: -70, y: -46, rotation: 360, duration: 1.5, transformOrigin: "50% 50%" })
          // The fork: it should go up and right, but it drops down the wrong branch.
          .to("[data-box]", { x: 0, y: 0, rotation: 450, duration: 1, ease: "power1.in", transformOrigin: "50% 50%" })
          .to("[data-box]", { rotation: 450 + 10, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 3, transformOrigin: "50% 50%" }, "+=0.15")
          .to("[data-q]", { autoAlpha: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, "<")
          .to({}, { duration: 1.6 })
          .to("[data-box], [data-q]", { autoAlpha: 0, duration: 0.35 })
          .set("[data-box]", { autoAlpha: 1, x: -190, y: -46, rotation: 0 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <svg ref={root} viewBox="0 0 420 170" aria-hidden className={className} fill="none" strokeLinecap="round">
      {/* The route out of Mysore, and the fork */}
      <path d="M20 96 H190" stroke="var(--color-teal)" strokeWidth="2" strokeDasharray="2 9" />
      <path d="M190 96 C 240 96, 270 60, 330 52 H400" stroke="var(--color-teal)" strokeWidth="2" strokeDasharray="2 9" />
      <path d="M190 96 C 230 100, 250 136, 290 142" stroke="var(--color-ivory)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 9" />
      <circle cx="20" cy="96" r="4" fill="var(--color-teal)" />
      <text x="20" y="80" fill="var(--color-stone)" fontSize="11" fontFamily="var(--font-mono)">Mysore</text>
      {/* Destination pin */}
      <g transform="translate(400 52)">
        <circle r="5" fill="var(--color-teal)" />
        <circle r="10" stroke="var(--color-teal)" strokeOpacity="0.4" />
      </g>

      {/* The parcel: drawn at the wrong turn; the timeline moves it relative to there */}
      <g transform="translate(300 126)">
        <g data-box>
          <rect x="-14" y="-14" width="28" height="28" rx="2" fill="var(--color-night-3)" stroke="var(--color-ivory)" strokeOpacity="0.8" strokeWidth="1.5" />
          <rect x="-3" y="-14" width="6" height="28" fill="var(--color-teal)" />
        </g>
        <text data-q x="16" y="-22" fill="var(--color-teal-light)" fontSize="22" fontFamily="var(--font-display)">?</text>
      </g>
    </svg>
  );
}
