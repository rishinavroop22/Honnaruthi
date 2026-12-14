"use client";

import { MotionConfig, motion } from "motion/react";

const ease = [0.65, 0, 0.35, 1] as const;

/**
 * The quote leaves: a filled-in sheet folds into a paper plane, which flies off to the
 * top right over a dotted trail. Transform and opacity only; under reduced motion the
 * plane simply rests at the end of its trail.
 */
export function PlaneSend() {
  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="relative h-28 w-full max-w-[22rem] overflow-hidden">
        <svg viewBox="0 0 320 112" className="absolute inset-0 h-full w-full" fill="none">
          {/* Trail: dots appear one after another as the plane passes */}
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10;
            const x = 40 + t * 236;
            const y = 86 - Math.sin(t * Math.PI * 0.9) * 46 - t * 18;
            return (
              <motion.circle
                key={i}
                cx={x}
                cy={y}
                r={1.8}
                fill="var(--color-teal)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ delay: 0.95 + t * 0.75, duration: 0.2 }}
              />
            );
          })}
        </svg>

        {/* The sheet: lines of the request, then it folds away */}
        <motion.div
          className="absolute top-[50px] left-[16px] h-[52px] w-[42px] origin-bottom rounded-[2px] border border-ivory/60 bg-night p-[6px]"
          initial={{ scaleY: 1, opacity: 1 }}
          animate={{ scaleY: 0.2, opacity: 0 }}
          transition={{ delay: 0.45, duration: 0.35, ease }}
        >
          {[0.9, 0.7, 0.85, 0.55].map((w, i) => (
            <motion.span
              key={i}
              className="mb-[5px] block h-[2px] origin-left bg-teal/80"
              style={{ width: `${w * 100}%` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.05 + i * 0.07, duration: 0.25, ease }}
            />
          ))}
        </motion.div>

        {/* The plane: appears where the sheet was, then flies the trail */}
        <motion.div
          className="absolute top-[62px] left-[22px] text-ivory"
          initial={{ opacity: 0, scale: 0.6, x: 0, y: 0, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 1],
            scale: [0.6, 1, 1, 1],
            x: [0, 0, 120, 262],
            y: [0, 0, -46, -64],
            rotate: [0, 0, -18, -6],
          }}
          transition={{ delay: 0.7, duration: 1.3, times: [0, 0.18, 0.6, 1], ease: "easeInOut" }}
        >
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round">
            <path d="M2 11.5 21.5 3 15 21l-3.5-7.5L2 11.5Z" fill="var(--color-teal)" fillOpacity={0.25} />
            <path d="m11.5 13.5 10-10.5" />
          </svg>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
