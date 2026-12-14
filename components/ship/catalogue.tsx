"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, Phone, Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORIES, GROUPS, PHONES, whatsappLink, type Group } from "@/lib/business";
import { WhatsAppQuote } from "@/components/whatsapp";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/** Search and filter the categories. State lives in the URL (?q=…&f=…) so results can be shared. */
export function Catalogue() {
  const params = useSearchParams();
  // The page owns the state; the URL only mirrors it, so typing never waits on navigation.
  const [q, setQ] = useState(() => params.get("q") ?? "");
  const [f, setF] = useState<Group | null>(() => {
    const v = params.get("f");
    return (GROUPS as string[]).includes(v ?? "") ? (v as Group) : null;
  });

  useEffect(() => {
    const p = new URLSearchParams();
    if (f) p.set("f", f);
    if (q) p.set("q", q);
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [q, f]);

  const update = (next: { q?: string; f?: Group | null }) => {
    if (next.q !== undefined) setQ(next.q);
    if (next.f !== undefined) setF(next.f);
  };

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return CATEGORIES.filter((c) => {
      if (f && c.group !== f) return false;
      const hay =
        `${c.name} ${c.note ?? ""} ${c.words} ${c.group}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [q, f]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-col gap-5 border-y border-ivory/10 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[420px]">
            <label htmlFor="ship-search" className="sr-only">
              Search what you can send
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-stone"
              strokeWidth={1.75}
            />
            <input
              id="ship-search"
              type="search"
              value={q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Try “saree”, “masala” or “mixer”"
              autoComplete="off"
              className="h-12 w-full rounded-[2px] border border-ivory/20 bg-night-2 pr-11 pl-11 text-[16px] text-ivory outline-none transition-colors placeholder:text-stone hover:border-ivory/40 focus:border-teal [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                onClick={() => update({ q: "" })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-stone hover:text-ivory"
              >
                <X className="size-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter by kind"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {[null, ...GROUPS].map((g) => {
              const on = f === g;
              return (
                <button
                  key={g ?? "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ f: g })}
                  className={cn(
                    "h-10 shrink-0 rounded-full border px-4 text-[14px] transition-colors",
                    on
                      ? "border-teal bg-teal text-night"
                      : "border-ivory/20 text-ivory/85 hover:border-teal/60",
                  )}
                >
                  {g ?? "All"}
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="mt-6 font-mono text-[12px] text-stone">
          {results.length === CATEGORIES.length
            ? `${results.length} kinds of things`
            : `${results.length} of ${CATEGORIES.length} match`}
        </p>

        <motion.ul
          layout
          className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((c) => (
              <motion.li
                key={c.name}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease }}
                className="group flex flex-col rounded-[3px] border border-ivory/10 bg-night-2 p-5 transition-colors duration-300 hover:border-teal/50 md:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[11px] text-stone md:text-[12px]">
                    {c.group}
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-teal/30 text-teal transition-colors duration-300 group-hover:border-teal group-hover:bg-teal group-hover:text-night md:size-11">
                    <CategoryIcon name={c.name} className="size-[17px]" />
                  </span>
                </div>
                <h2 className="mt-10 font-display text-[1.5rem] leading-tight font-medium md:mt-14 md:text-[1.875rem]">
                  {c.name}
                </h2>
                <p className="mt-1.5 min-h-[1.5em] text-[13px] leading-snug text-stone md:text-[14px]">
                  {c.note ?? ""}
                </p>
                <a
                  href={whatsappLink(`Hello Honnaruti, I'd like a free quote for sending ${c.name.toLowerCase()} abroad.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-teal transition-colors hover:text-teal-light"
                >
                  Free quote<span className="sr-only"> for {c.name} on WhatsApp</span>
                  <ArrowRight
                    aria-hidden
                    className="size-3.5"
                    strokeWidth={1.75}
                  />
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {results.length === 0 && (
          <div className="mt-2 rounded-[3px] border border-teal/30 bg-night-2 p-7 md:p-9">
            <h2 className="font-display text-[1.75rem] leading-tight font-medium">
              Not on the list?
            </h2>
            <p className="mt-2 max-w-[52ch] text-stone">
              It may still be possible. Message or call us with what it is and where
              it’s going.
            </p>
            <WhatsAppQuote className="mt-5" message={`Hello Honnaruti, can I send this abroad? ${q}`} />
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              {PHONES.map((p) => (
                <a
                  key={p.href}
                  href={p.href}
                  className="inline-flex items-center gap-2 font-mono text-[16px] hover:text-teal"
                >
                  <Phone
                    aria-hidden
                    className="size-4 text-teal"
                    strokeWidth={1.5}
                  />
                  {p.display}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
