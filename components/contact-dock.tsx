"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { MessageCircle, Phone, X } from "lucide-react";
import { LANGUAGES, PHONES, whatsappLink } from "@/lib/business";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Phones only: a floating WhatsApp button, bottom right, that opens the free-quote chat and the call numbers.
 * Hidden on /quote (the form has its own actions) and /journey (its step controls sit there) and until the visitor has scrolled a little.
 */
export function ContactDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (pathname === "/quote" || pathname === "/journey") return null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {(shown || open) && (
          <motion.div
            ref={panel}
            className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 md:hidden"
            style={{ marginBottom: "env(safe-area-inset-bottom)" }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease }}
          >
            <AnimatePresence>
              {open && (
                <motion.div
                  id="contact-dock"
                  className="w-[min(18rem,calc(100vw-2rem))] rounded-[3px] border border-gold/30 bg-night-2 p-5 text-ivory shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.25, ease }}
                  style={{ transformOrigin: "bottom right" }}
                >
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center justify-center gap-2 rounded-[2px] bg-gold font-medium text-night hover:bg-gold-light"
                  >
                    <MessageCircle aria-hidden className="size-[18px]" strokeWidth={1.75} />
                    Free quote on WhatsApp
                  </a>
                  <p className="mt-5 font-mono text-[12px] text-gold">Or call</p>
                  <ul className="mt-3 flex flex-col gap-1">
                    {PHONES.map((p) => (
                      <li key={p.href}>
                        <a
                          href={p.href}
                          className="flex h-11 items-center gap-2.5 font-mono text-[17px] hover:text-gold"
                        >
                          <Phone
                            aria-hidden
                            className="size-4 text-gold"
                            strokeWidth={1.5}
                          />
                          {p.display}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[13px] text-stone">{LANGUAGES}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="contact-dock"
              aria-label={open ? "Close contact options" : "Contact Honnaruti on WhatsApp or by phone"}
              className="flex size-14 items-center justify-center rounded-full bg-gold text-night shadow-[0_12px_32px_-12px_rgb(0_0_0/0.9)] transition-colors hover:bg-gold-light"
            >
              {open ? (
                <X className="size-5" strokeWidth={1.75} />
              ) : (
                <MessageCircle className="size-6" strokeWidth={1.75} />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
