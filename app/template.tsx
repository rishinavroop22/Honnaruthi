"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { navState } from "@/lib/nav-state";

/** Streaks of the logo: white fading in from the left, one teal. Top offset, height, width (vw), colour. */
const STREAKS: [string, number, number, "ivory" | "teal"][] = [
  ["22%", 14, 46, "ivory"],
  ["34%", 10, 38, "ivory"],
  ["46%", 18, 58, "teal"],
  ["60%", 10, 34, "ivory"],
  ["71%", 14, 44, "ivory"],
];

/** The logo's speed lines sweep across once while the new page fades in. */
function Streaks({ onDone }: { onDone: () => void }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {STREAKS.map(([top, h, w, tone], i) => (
        <motion.span
          key={top}
          className="absolute left-0 rounded-r-[2px]"
          style={{
            top,
            height: h,
            width: `${w}vw`,
            backgroundImage:
              tone === "teal"
                ? "linear-gradient(90deg, transparent, var(--color-teal-deep) 40%, var(--color-teal))"
                : "linear-gradient(90deg, transparent, rgb(245 248 251 / 0.85))",
          }}
          initial={{ x: "-110%" }}
          animate={{ x: "260%" }}
          transition={{ duration: 0.6, delay: i * 0.04, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={i === STREAKS.length - 1 ? onDone : undefined}
        />
      ))}
    </div>
  );
}

/**
 * Page transition: the logo's streaks sweep across and the new page fades in.
 * Opacity only on the page, so fixed and pinned elements (the hero, the Journey track)
 * are not disturbed by a transform. The first page shows at once.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [first] = useState(() => navState.first);
  const [streaks, setStreaks] = useState(!first);
  useEffect(() => {
    navState.first = false;
  }, []);
  return (
    <>
      <motion.div
        className="flex flex-1 flex-col"
        initial={first ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, delay: first ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
      {streaks && !reduce && <Streaks onDone={() => setStreaks(false)} />}
    </>
  );
}
