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
import { COUNTRIES, whatsappLink } from "@/lib/business";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// The WebGL scene is client-only and loaded after the text, so the h1 is the LCP element.
const CargoOrbitScene = dynamic(() => import("./scene"), { ssr: false });

/** The story takes this share of the pinned scroll; the rest hands the globe to the logo. */
const STORY = 0.86;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const timeFormats = new Map<string, Intl.DateTimeFormat>();
/** The real current time in a lane's city, e.g. "2:32 PM". */
function localTime(tz: string) {
  let f = timeFormats.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });
    timeFormats.set(tz, f);
  }
  return f.format(new Date());
}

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
  const state = useRef<OrbitState>({ progress: 0, fly: 0, pointer: { x: 0, y: 0 } });
  const sceneRef = useRef<HTMLDivElement>(null);
  const arrivalRef = useRef<HTMLDivElement>(null);
  const arrivalTextRef = useRef<HTMLSpanElement>(null);
  const calloutTimeRef = useRef<HTMLSpanElement>(null);
  const shownArrival = useRef(-1);
  const logoRef = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const flyingRef = useRef(false);
  const closeInnerRef = useRef<HTMLDivElement>(null);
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

  // The globe leans toward the cursor: share its position with the scene (fine pointers only).
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      state.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => () => document.documentElement.removeAttribute("data-hero-flying"), []);

  // Live local time in the lane callout and the arrival label.
  useEffect(() => {
    const tick = () => {
      if (shownIndex.current >= 0 && calloutTimeRef.current)
        calloutTimeRef.current.textContent = `${localTime(LANES[shownIndex.current].tz)} local time`;
      if (shownArrival.current >= 0 && arrivalTextRef.current) {
        const lane = LANES[shownArrival.current];
        arrivalTextRef.current.textContent = `Opened in ${lane.country} · ${localTime(lane.tz)}`;
      }
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Called by the scene every frame: move the DOM labels onto their 3D points.
  const onFrame = useCallback((frame: OrbitFrame) => {
    if (!readyRef.current) {
      readyRef.current = true;
      setReady(true);
    }
    const pin = pinRef.current;
    if (pin) {
      pin.style.transform = `translate3d(${frame.pin.x.toFixed(1)}px, ${frame.pin.y.toFixed(1)}px, 0)`;
      pin.style.opacity = frame.pin.opacity.toFixed(3);
    }
    const callout = calloutRef.current;
    if (callout) {
      const { index } = frame.callout;
      if (index >= 0) {
        // Keep the label clear of the header bar.
        const cy = Math.max(frame.callout.y, window.innerWidth >= 768 ? 112 : 96);
        callout.style.transform = `translate3d(${frame.callout.x.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        if (index !== shownIndex.current) {
          shownIndex.current = index;
          const lane = LANES[index];
          if (calloutTextRef.current) calloutTextRef.current.textContent = `${lane.category} → ${lane.country}`;
          if (calloutIndexRef.current) calloutIndexRef.current.textContent = `Lane 0${index + 1} / 0${LANES.length}`;
          if (calloutTimeRef.current) calloutTimeRef.current.textContent = `${localTime(lane.tz)} local time`;
        }
      }
      callout.style.opacity = frame.callout.opacity.toFixed(3);
    }

    const arrival = arrivalRef.current;
    if (arrival) {
      const { index } = frame.arrival;
      if (index >= 0) {
        arrival.style.transform = `translate3d(${frame.arrival.x.toFixed(1)}px, ${Math.max(frame.arrival.y, 88).toFixed(1)}px, 0)`;
        if (index !== shownArrival.current) {
          shownArrival.current = index;
          const lane = LANES[index];
          if (arrivalTextRef.current) arrivalTextRef.current.textContent = `Opened in ${lane.country} · ${localTime(lane.tz)}`;
        }
      }
      arrival.style.opacity = frame.arrival.opacity.toFixed(3);
    }

    // The hand-off: the globe shrinks and travels into the globe of the header logo.
    const scene = sceneRef.current;
    const fly = state.current.fly;
    logoRef.current ??= document.querySelector<HTMLElement>("[data-logo-mark]");
    const logo = logoRef.current;
    // On tall screens the globe's path to the logo crosses the closing text: fade the text
    // while the globe centres, so it flies over clear space.
    const inner = closeInnerRef.current;
    if (inner) {
      const tall = window.innerHeight > window.innerWidth;
      inner.style.opacity = tall && fly > 0 ? (1 - seg(fly, 0, 0.3)).toFixed(3) : "";
    }

    // While the globe flies, the header bar clears so it can be seen landing.
    const flying = fly > 0.02;
    if (flying !== flyingRef.current) {
      flyingRef.current = flying;
      document.documentElement.toggleAttribute("data-hero-flying", flying);
    }
    if (scene) {
      if (fly > 0.3 && logo && frame.globe.r > 0) {
        const rect = logo.getBoundingClientRect();
        // The globe in the logo sits at about 57% across and halfway down, 23% of its width wide.
        const tx = rect.left + rect.width * 0.575;
        const ty = rect.top + rect.height * 0.5;
        const tr = rect.width * 0.115;
        const e = easeInOut(seg(fly, 0.3, 1));
        const scale = 1 + (tr / frame.globe.r - 1) * e;
        scene.style.transformOrigin = `${frame.globe.x.toFixed(1)}px ${frame.globe.y.toFixed(1)}px`;
        scene.style.transform = `translate3d(${((tx - frame.globe.x) * e).toFixed(1)}px, ${((ty - frame.globe.y) * e).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        scene.style.opacity = (1 - seg(fly, 0.86, 1)).toFixed(3);
        // The logo takes it in: a small swell as the globe lands.
        const bump = Math.sin(Math.PI * seg(fly, 0.82, 1));
        logo.style.transform = `scale(${(1 + 0.14 * bump).toFixed(3)})`;
      } else if (scene.style.transform) {
        scene.style.transform = "";
        scene.style.opacity = "";
        if (logo) logo.style.transform = "";
      }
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
            end: "+=300%",
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              state.current.progress = Math.min(1, self.progress / STORY);
              state.current.fly = seg(self.progress, 0.9, 1);
            },
          },
        });
        // Beat positions are story progress, scaled into the longer pin.
        const at = (v: number) => v * STORY;
        tl.to("[data-beat='intro']", { autoAlpha: 0, y: -48, duration: at(0.12) }, at(0.16))
          .fromTo("[data-beat='lanes']", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: at(0.06) }, at(0.26))
          .to("[data-beat='lanes']", { autoAlpha: 0, duration: at(0.05) }, at(0.46))
          .fromTo("[data-beat='close']", { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: at(0.1) }, at(0.82))
          .fromTo("[data-beat='scroll-cue']", { autoAlpha: 1 }, { autoAlpha: 0, duration: at(0.04) }, at(0.02))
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
    <>
    {/* Top bar: fixed, drawn over the hero */}
    <SiteHeader current="/" overlay />
    <section
      ref={section}
      data-keep-header
      aria-labelledby="hero-title"
      className="relative isolate h-svh min-h-[560px] w-full overflow-hidden bg-night text-ivory"
    >
      {/* 3D scene */}
      <div ref={sceneRef} aria-hidden className="absolute inset-0 -z-0 will-change-transform">
        <CargoOrbitScene state={state} onFrame={onFrame} lite={lite} still={still} active={active} />
      </div>

      {/* While the globe loads: the logo's speed lines run in place */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-[30%] z-[1] mx-auto flex w-[min(30rem,80vw)] flex-col gap-3 transition-opacity duration-700 motion-reduce:hidden ${ready ? "opacity-0" : "opacity-100"}`}
      >
        {[
          [0.9, 0, "rgb(245 248 251 / 0.5)"],
          [1.2, 0.15, "var(--color-teal)"],
          [1, 0.3, "rgb(245 248 251 / 0.5)"],
        ].map(([dur, delay, color]) => (
          <span key={String(delay)} className="relative block h-2 overflow-hidden">
            <span
              className="absolute inset-y-0 left-0 w-1/2 animate-[streak-run_linear_infinite]"
              style={{
                animationDuration: `${dur}s`,
                animationDelay: `${delay}s`,
                backgroundImage: `linear-gradient(90deg, transparent, ${color})`,
              }}
            />
          </span>
        ))}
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
        <div ref={arrivalRef} className="absolute left-0 top-0 opacity-0 will-change-transform">
          <div className="-translate-x-1/2 translate-y-3 whitespace-nowrap border border-teal-light/50 bg-night/85 px-2.5 py-1 font-mono text-[11px] text-teal-light backdrop-blur-[2px]">
            <span ref={arrivalTextRef} />
          </div>
        </div>
        <div ref={calloutRef} className="absolute left-0 top-0 opacity-0 will-change-transform">
          <div className="relative ml-4 -mt-4 flex items-start">
            <span className="absolute -left-4 top-4 h-px w-4 bg-teal" />
            <div className="border border-teal/60 bg-night/85 px-3 py-2 font-mono text-[11px] leading-snug backdrop-blur-[2px]">
              <span ref={calloutIndexRef} className="block text-stone" />
              <span ref={calloutTextRef} className="block whitespace-nowrap text-ivory" />
              <span ref={calloutTimeRef} className="block whitespace-nowrap text-teal" />
            </div>
          </div>
        </div>
      </div>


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
              className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-[background-color,scale] duration-200 hover:bg-teal-light active:scale-[0.97] motion-reduce:active:scale-100"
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
        <div ref={closeInnerRef} className="max-w-[30rem]">
          <p className="mb-4 font-mono text-[13px] text-teal">From Mysore to {COUNTRIES} countries</p>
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
              className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-[background-color,scale] duration-200 hover:bg-teal-light active:scale-[0.97] motion-reduce:active:scale-100"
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
            Lit up: our most popular destinations, from the USA and UK to Australia and Ireland.
            <br />
            Lanes and parcels are illustrative.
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
    </>
  );
}
