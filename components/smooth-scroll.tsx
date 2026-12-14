"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Runs inside ReactLenis, so it gets the instance once it exists. */
function LenisGsapBridge() {
  const lenis = useLenis(ScrollTrigger.update);
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, [lenis]);

  // A new page starts at the top, unless the link points at a section.
  useEffect(() => {
    if (lenis && !window.location.hash)
      lenis.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);

  return null;
}

/**
 * Lenis smooth scrolling for wheel and trackpad (touch stays native), driven by gsap.ticker
 * so ScrollTrigger sees every frame. Native wheel under reduced motion and until hydrated.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );

  // Always rendered (switching wrappers would remount the page); under reduced motion,
  // and before hydration, the wheel is simply left native.
  return (
    <ReactLenis
      root
      autoRaf={false}
      options={{ duration: 1.1, smoothWheel: !reduce, syncTouch: false }}
    >
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  );
}
