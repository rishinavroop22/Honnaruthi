"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { PROOF, SINCE } from "@/lib/business";
import { cn } from "@/lib/utils";

const fmt = new Intl.NumberFormat("en-US");
const noop = () => () => {};

/** True once hydrated; the server and the first client render see false. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/**
 * Counts up to a confirmed figure the first time it is on screen, ending on exactly the
 * figure in lib/business.ts. The server renders the final figure, so without scripts
 * (and under reduced motion) the true number shows at once.
 */
function CountUp({ value, run }: { value: string; run: boolean }) {
  const final = value.replace("+", "");
  const target = Number(value.replace(/[^\d]/g, ""));
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !run) return;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => setDone(true),
    });
    return () => controls.stop();
  }, [run, reduce, target]);

  return (
    <>
      <span aria-hidden className="tabular-nums">{reduce || done ? final : fmt.format(shown)}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

function Rule({ i, on }: { i: number; on: boolean }) {
  return (
    <motion.span
      aria-hidden
      className="absolute inset-x-0 -top-px h-px origin-left bg-teal"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: on ? 1 : 0 }}
      transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

/** The two confirmed figures plus the year, in one row. Each top rule draws in as the row arrives. */
export function ProofRow({ className }: { className?: string }) {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const hydrated = useHydrated();

  return (
    <dl ref={ref} className={cn("grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3", className)}>
      {PROOF.map((p, i) => (
        <div key={p.label} className="relative flex flex-col border-t border-teal/25 pt-4">
          <Rule i={i} on={inView} />
          <dt className="order-2 mt-2 text-[15px] text-stone">{p.label}</dt>
          <dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-medium text-ivory">
            {hydrated ? <CountUp value={p.value} run={inView} /> : p.value.replace("+", "")}
            {p.value.endsWith("+") && <span aria-hidden className="ml-1 align-[0.35em] font-sans text-[0.5em] font-light text-teal">+</span>}
          </dd>
        </div>
      ))}
      <div className="relative col-span-2 border-t border-teal/25 pt-4 sm:col-span-1">
        <Rule i={PROOF.length} on={inView} />
        <dt className="sr-only">Since</dt>
        <dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-medium text-teal italic">{SINCE}</dd>
        <dd className="mt-2 text-[15px] text-stone">Serving customers since</dd>
      </div>
    </dl>
  );
}
