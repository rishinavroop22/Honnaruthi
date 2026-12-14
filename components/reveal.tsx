"use client";

import type { ComponentProps } from "react";
import { MotionConfig, motion, type Variants } from "motion/react";

const list: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.05 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

/** A list whose items come in one after another the first time it scrolls into view. */
export function RevealList(props: ComponentProps<typeof motion.ul>) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.ul initial="hidden" whileInView="shown" viewport={{ once: true, margin: "0px 0px -10% 0px" }} variants={list} {...props} />
    </MotionConfig>
  );
}

export function RevealItem(props: ComponentProps<typeof motion.li>) {
  return <motion.li variants={item} {...props} />;
}
