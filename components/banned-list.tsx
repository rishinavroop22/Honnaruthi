"use client";

import { Banknote, Battery, Coins, Flame, Magnet, Shell, type LucideIcon } from "lucide-react";
import { MotionConfig, motion, type Variants } from "motion/react";

const ICONS: Record<string, LucideIcon> = {
  "Flammable items": Flame,
  Batteries: Battery,
  Gold: Coins,
  Currency: Banknote,
  Shells: Shell,
  Magnets: Magnet,
};

const list: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.14 } } };
// The icon is revealed left to right from behind a mask, then a teal line strikes through it.
const reveal: Variants = {
  hidden: { x: "-101%" },
  shown: { x: "0%", transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] } },
};
const icon: Variants = {
  hidden: { x: "101%" },
  shown: { x: "0%", transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] } },
};
const strike: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 0.35, delay: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
const label: Variants = {
  hidden: { opacity: 0, x: -8 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * What can't be shipped, as pictures: each item is drawn in, then crossed out.
 * Transform and opacity only. Under reduced motion the crossed-out icons show at once.
 */
export function BannedList({ items }: { items: readonly string[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.ul
        className="grid gap-x-8 sm:grid-cols-2"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        variants={list}
      >
        {items.map((item) => {
          const Icon = ICONS[item] ?? Flame;
          return (
            <motion.li key={item} variants={{}} className="flex items-center gap-5 border-b border-ivory/10 py-5">
              <span
                aria-hidden
                className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-teal/30 bg-night-2"
              >
                <motion.span variants={reveal} className="absolute inset-0 overflow-hidden">
                  <motion.span variants={icon} className="absolute inset-0 flex items-center justify-center text-ivory/85">
                    <Icon className="size-6" strokeWidth={1.4} />
                  </motion.span>
                </motion.span>
                <span className="absolute inset-0 flex -rotate-45 items-center justify-center">
                  <motion.span variants={strike} className="h-[2px] w-[118%] shrink-0 origin-left rounded-full bg-teal" />
                </span>
              </span>
              <motion.span variants={label} className="font-display text-[1.5rem] leading-tight">
                {item}
                <span className="sr-only"> (not allowed)</span>
              </motion.span>
            </motion.li>
          );
        })}
      </motion.ul>
    </MotionConfig>
  );
}
