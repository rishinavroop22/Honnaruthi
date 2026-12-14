"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowDown } from "lucide-react";
import { LANES, ORIGIN, formatCoords } from "@/lib/cargo-orbit/data";
import type { OrbitFrame, OrbitState } from "./scene";
import { SiteHeader } from "@/components/site-header";
import { whatsappLink } from "@/lib/business";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// The WebGL scene is client-only and loaded after the text, so the h1 is the LCP element.
const CargoOrbitScene = dynamic(() => import("./scene"), { ssr: false });

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function CargoOrbitHero() {
  const section = useRef<HTMLElement>(null);
  const state = useRef<OrbitState>({ progress: 0 });
  const pinRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const calloutTextRef = useRef<HTMLSpanElement>(null);
  const calloutIndexRef = useRef<HTMLSpanElement>(null);
  const shownIndex = useRef(-1);

  const lite = useMediaQuery("(max-width: 767px)");
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [active, setActive] = useState(true);

  // Stop rendering while the hero is off-screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    if (section.current) io.observe(section.current);
    return () => io.disconnect();
  }, []);

  // Called by the scene every frame: move the DOM labels onto their 3D points.
  const onFrame = useCallback((frame: OrbitFrame) => {
    const pin = pinRef.current;
    if (pin) {
      pin.style.transform = `translate3d(${frame.pin.x.toFixed(1)}px, ${frame.pin.y.toFixed(1)}px, 0)`;
      pin.style.opacity = frame.pin.opacity.toFixed(3);
    }
    const callout = calloutRef.current;
    if (callout) {
      const { index } = frame.callout;
      if (index >= 0) {
        callout.style.transform = `translate3d(${frame.callout.x.toFixed(1)}px, ${frame.callout.y.toFixed(1)}px, 0)`;
        if (index !== shownIndex.current) {
          shownIndex.current = index;
          const lane = LANES[index];
          if (calloutTextRef.current) calloutTextRef.current.textContent = `${lane.category} → ${lane.country}`;
          if (calloutIndexRef.current) calloutIndexRef.current.textContent = `Lane 0${index + 1} / 0${LANES.length}`;
        }
      }
      callout.style.opacity = frame.callout.opacity.toFixed(3);
    }
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrance: headline lines wipe in left to right, like the logo's speed lines.
        gsap.from("[data-wipe]", {
          clipPath: "inset(0 100% 0 0)",
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.12,
          delay: 0.25,
        });
        gsap.from("[data-rise]", { autoAlpha: 0, y: 16, duration: 0.6, ease: "power3.out", stagger: 0.06, delay: 0.7 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "+=250%",
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              state.current.progress = self.progress;
            },
          },
        });
        tl.to("[data-beat='intro']", { autoAlpha: 0, y: -48, duration: 0.12 }, 0.16)
          .fromTo("[data-beat='lanes']", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.26)
          .to("[data-beat='lanes']", { autoAlpha: 0, duration: 0.05 }, 0.46)
          .fromTo("[data-beat='close']", { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.82)
          .fromTo("[data-beat='scroll-cue']", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.04 }, 0.02)
          .set({}, {}, 1);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        state.current.progress = 1;
        gsap.set("[data-beat='lanes'], [data-beat='scroll-cue']", { autoAlpha: 0 });
        gsap.set("[data-beat='close']", { autoAlpha: 0 });
      });

      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      className="relative isolate h-svh min-h-[560px] w-full overflow-hidden bg-night text-ivory"
    >
      {/* 3D scene */}
      <div aria-hidden className="absolute inset-0 -z-0">
        <CargoOrbitScene state={state} onFrame={onFrame} lite={lite} still={still} active={active} />
      </div>

      {/* Keeps text readable over the Earth texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[62%] bg-gradient-to-t from-night via-night/75 to-transparent"
      />

      {/* Labels that track 3D points */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
        <div ref={pinRef} className="absolute left-0 top-0 opacity-0 will-change-transform">
          <div className="-translate-x-1/2 -translate-y-full pb-2 text-center font-mono text-[11px] leading-tight text-teal">
            <div className="font-medium tracking-wide">{ORIGIN.name}</div>
            <div className="text-stone">{formatCoords(ORIGIN.lat, ORIGIN.lon)}</div>
          </div>
        </div>
        <div ref={calloutRef} className="absolute left-0 top-0 opacity-0 will-change-transform">
          <div className="relative ml-4 -mt-4 flex items-start">
            <span className="absolute -left-4 top-4 h-px w-4 bg-teal" />
            <div className="border border-teal/60 bg-night/85 px-3 py-2 font-mono text-[11px] leading-snug backdrop-blur-[2px]">
              <span ref={calloutIndexRef} className="block text-stone" />
              <span ref={calloutTextRef} className="block whitespace-nowrap text-ivory" />
            </div>
          </div>
        </div>
      </div>

      {/* Top bar */}
      <SiteHeader current="/" className="absolute inset-x-0 top-0" />

      {/* Beat 1: intro */}
      <div
        data-beat="intro"
        className="absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1360px] px-5 pb-14 md:px-8 md:pb-20"
      >
        <p data-rise className="mb-6 font-mono text-[13px] text-teal">
          International courier &amp; cargo · Mysore, since 2017
        </p>
        <h1
          id="hero-title"
          className="font-display text-[clamp(3.25rem,8.6vw,8.5rem)] leading-[0.94] font-medium tracking-[-0.025em]"
        >
          <span data-wipe className="block">Packed in Mysore.</span>
          <span data-wipe className="block font-normal text-teal italic">Opened anywhere.</span>
        </h1>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p data-rise className="max-w-[44ch] text-[17px] leading-relaxed text-ivory/80 md:text-lg">
            Doorstep pickup across Mysore, Bangalore, Coorg and Mandya. We pack it carefully and send it to your
            family abroad.
          </p>
          <div data-rise className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-colors hover:bg-teal-light"
            >
              Get a quote <ArrowRight className="size-4" strokeWidth={1.75} />
              <span className="sr-only"> on WhatsApp</span>
            </a>
            <Link
              href="/what-we-ship"
              className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium text-ivory transition-colors hover:border-teal hover:text-teal-light"
            >
              What can I send?
            </Link>
          </div>
        </div>
      </div>

      {/* Beat 2: lanes */}
      <div
        data-beat="lanes"
        className="invisible absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1360px] px-5 pb-14 opacity-0 md:px-8 md:pb-20"
      >
        <p className="font-mono text-[13px] text-teal">Lanes out of Mysore</p>
        <p className="mt-3 max-w-[30ch] font-display text-[clamp(1.875rem,3.8vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.015em]">
          Every parcel starts at our door.
        </p>
      </div>

      {/* Beat 4: settle + CTA */}
      <div
        data-beat="close"
        className="invisible absolute inset-x-0 top-0 z-20 mx-auto flex h-full max-w-[1360px] flex-col justify-start px-5 pt-28 opacity-0 md:justify-center md:px-8 md:pt-0"
      >
        <div className="max-w-[30rem]">
          <h2 className="font-display text-[clamp(2.25rem,4.8vw,4.25rem)] leading-[0.98] font-medium tracking-[-0.02em]">
            Send home <em className="font-normal text-teal">what matters.</em>
          </h2>
          <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-ivory/80">
            Sweets, spices, idols, clothes, books and more, packed by hand and sent on from Mysore.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-colors hover:bg-teal-light"
            >
              Get a quote <ArrowRight className="size-4" strokeWidth={1.75} />
              <span className="sr-only"> on WhatsApp</span>
            </a>
            <Link
              href="/journey"
              className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium text-ivory transition-colors hover:border-teal hover:text-teal-light"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-8 font-mono text-[12px] leading-relaxed text-stone">
            Example lanes: {LANES.map((l) => l.country).join(" · ")}
            <br />
            Illustrative routes to four of our most popular destinations.
          </p>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        data-beat="scroll-cue"
        aria-hidden
        className="absolute bottom-5 right-5 z-20 hidden items-center gap-2 font-mono text-[12px] text-stone md:right-8 md:flex"
      >
        Scroll <ArrowDown className="size-3.5" strokeWidth={1.75} />
      </div>
    </section>
  );
}
