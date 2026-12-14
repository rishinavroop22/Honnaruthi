"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { PHONES, QUOTE_CTA, whatsappLink } from "@/lib/business";
import { NAV } from "@/lib/nav";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Phone and tablet menu (below lg): a full-screen sheet, portalled to <body> so no
 * section's stacking context can sit over it. Escape or the close button shuts it.
 */
export function MobileMenu({ current }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const opened = opener.current;
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      opened?.focus();
    };
  }, [open, lenis]);

  return (
    <MotionConfig reducedMotion="user">
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label="Open menu"
        className="flex size-11 items-center justify-center rounded-full border border-ivory/20 text-ivory transition-colors hover:border-gold hover:text-gold lg:hidden"
      >
        <Menu className="size-[18px]" strokeWidth={1.5} />
      </button>

      {open !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                id="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                className="fixed inset-0 z-50 flex flex-col bg-night px-5 pt-3 pb-8 text-ivory md:px-8 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex h-13 items-center justify-end md:h-17">
                  <button
                    ref={closer}
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className="flex size-11 items-center justify-center rounded-full border border-ivory/20 transition-colors hover:border-gold hover:text-gold"
                  >
                    <X className="size-[18px]" strokeWidth={1.5} />
                  </button>
                </div>

                <nav aria-label="Main" className="mt-8 flex-1">
                  <ul className="flex flex-col">
                    {[{ label: "Home", href: "/" }, ...NAV, { label: "Track a parcel", href: "/track" }].map((n, i) => (
                      <motion.li
                        key={n.href}
                        className="border-b border-ivory/10"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.5,
                          ease,
                          delay: 0.05 + i * 0.05,
                        }}
                      >
                        <Link
                          href={n.href}
                          onClick={() => setOpen(false)}
                          aria-current={current === n.href ? "page" : undefined}
                          className="block py-4 font-display text-[2rem] leading-tight font-medium transition-colors hover:text-gold aria-[current=page]:text-gold"
                        >
                          {n.label}
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </nav>

                <div className="flex flex-col gap-5">
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-13 items-center justify-center gap-2.5 rounded-[2px] bg-gold font-medium text-night transition-colors hover:bg-gold-light"
                  >
                    <MessageCircle aria-hidden className="size-[18px]" strokeWidth={1.75} />
                    {QUOTE_CTA}
                  </a>
                  <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                    {PHONES.map((p) => (
                      <a
                        key={p.href}
                        href={p.href}
                        className="inline-flex items-center gap-2 font-mono text-[15px] hover:text-gold"
                      >
                        <Phone
                          aria-hidden
                          className="size-3.5 text-gold"
                          strokeWidth={1.5}
                        />
                        {p.display}
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </MotionConfig>
  );
}
