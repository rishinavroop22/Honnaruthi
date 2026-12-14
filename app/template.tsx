"use client";

import { useEffect } from "react";
import { motion } from "motion/react";

// The first page a visitor lands on is shown at once (also before scripts load);
// only later page changes fade in.
let firstPage = true;

/**
 * Page transition: each new page fades in. Opacity only, so fixed and pinned
 * elements (the hero, the Journey track) are not disturbed by a transform.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const initial = firstPage ? false : { opacity: 0 };
  useEffect(() => {
    firstPage = false;
  }, []);
  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={initial}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
