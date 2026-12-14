"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { navState } from "@/lib/nav-state";

gsap.registerPlugin(SplitText, useGSAP);

/**
 * Inner-page opening: the title rises into place line by line from behind a mask, the label
 * and lead fade up, and a thin teal rule draws underneath. Runs on page changes inside the
 * site only, so the page a visitor lands on shows at once; off under reduced motion.
 */
export function IntroReveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const rule = root.current?.querySelector("[data-intro-rule]");
      if (navState.first) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = root.current?.querySelector("[data-intro-title]");
        if (!title) return;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "pb-[0.08em]" });
        const tl = gsap.timeline({ delay: 0.15, onComplete: () => split.revert() });
        tl.from("[data-intro-fade]", { autoAlpha: 0, y: 14, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 0)
          .from(split.lines, { yPercent: 105, duration: 0.9, ease: "expo.out", stagger: 0.09 }, 0.05);
        if (rule) tl.from(rule, { scaleX: 0, duration: 1.1, ease: "expo.inOut" }, 0.2);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
