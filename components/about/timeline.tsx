"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type Milestone = {
  year: string;
  title: string;
  body: string;
  pending?: boolean;
};

/** A vertical timeline whose gold line draws as you scroll. Under reduced motion the line is simply full. */
export function Timeline({ items }: { items: Milestone[] }) {
  const root = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          line.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 70%",
              end: "bottom 60%",
              scrub: 0.4,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <ol ref={root} className="relative">
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-[7px] w-px bg-ivory/15"
      />
      <span
        ref={line}
        aria-hidden
        className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gold"
      />
      {items.map((m) => (
        <li key={m.year + m.title} className="relative pb-14 pl-12 last:pb-0">
          <span
            aria-hidden
            className={cn(
              "absolute top-1.5 left-0 size-[15px] rounded-full border bg-night",
              m.pending ? "border-dashed border-gold/60" : "border-gold",
            )}
          />
          <p className="font-display text-[2.25rem] leading-none text-gold italic">
            {m.year}
          </p>
          <h3 className="mt-3 font-display text-[1.625rem] leading-tight font-medium">
            {m.title}
          </h3>
          <p
            className={cn(
              "mt-2 max-w-[52ch] leading-relaxed",
              m.pending ? "text-stone" : "text-ivory/80",
            )}
          >
            {m.pending && (
              <span className="font-mono text-[12px] text-gold">
                To confirm ·{" "}
              </span>
            )}
            {m.body}
          </p>
        </li>
      ))}
    </ol>
  );
}
