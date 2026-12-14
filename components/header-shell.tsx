"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The header's scroll behaviour: clear at the top; a navy backing once the page moves;
 * hides while reading down and returns on the way up. It stays put while an element
 * marked data-keep-header (the homepage hero) is on screen.
 * Transform and opacity only; under reduced motion it never hides.
 */
export function HeaderShell({ children, className }: { children: ReactNode; className?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY.current;
      setScrolled(y > 80);
      const keep = document.querySelector("[data-keep-header]");
      const keepOn = keep ? keep.getBoundingClientRect().bottom > 80 : false;
      if (reduce.matches || keepOn || y < 160) setHidden(false);
      else if (dy > 4) setHidden(true);
      else if (dy < -4) setHidden(false);
      if (Math.abs(dy) > 4) lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      // Keyboard users always see the header when they tab into it.
      onFocus={() => setHidden(false)}
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        hidden && "-translate-y-full",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 border-b border-ivory/10 bg-night/85 backdrop-blur-md transition-opacity duration-300 [html[data-hero-flying]_&]:opacity-0",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="relative">{children}</div>
    </header>
  );
}
