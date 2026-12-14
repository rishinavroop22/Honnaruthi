import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORIES } from "@/lib/business";

/**
 * Homepage section 2: what Honnaruti ships, as the owner listed it.
 * A swipe rail on phones, an index grid from lg. Hover is colour only.
 */
export function WhatWeShip() {
  return (
    <section
      aria-labelledby="ship-title"
      className="bg-night py-24 text-ivory md:py-32"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="font-mono text-[13px] text-gold">What we ship</p>
          <h2
            id="ship-title"
            className="mt-5 max-w-[18ch] font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1] font-medium tracking-[-0.02em]"
          >
            From sweets and spices to{" "}
            <em className="font-normal text-gold">brass idols.</em>
          </h2>
        </div>
        <p className="max-w-[40ch] text-lg leading-relaxed text-stone">
          The things families send most, packed in bubble wrap and strong boxes at your door. Each country has its own rules, so we tell you what your destination allows first.
        </p>
      </div>

      <ul className="mx-auto mt-14 flex max-w-[1360px] snap-x snap-mandatory scroll-px-5 gap-px overflow-x-auto px-5 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.slice(0, 12).map((c, i) => {
          return (
            <li
              key={c.name}
              className="group relative flex w-[64%] shrink-0 snap-start flex-col justify-between gap-12 border border-ivory/10 bg-night-2 p-6 transition-colors duration-300 hover:border-gold/50 sm:w-[38%] md:p-7 lg:-mt-px lg:-ml-px lg:w-auto"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[12px] text-stone">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex size-11 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-night">
                  <CategoryIcon name={c.name} className="size-[18px]" />
                </span>
              </div>
              <div>
                <h3 className="font-display text-[1.75rem] leading-tight font-medium">
                  {c.name}
                </h3>
                <p className="mt-1.5 min-h-[1.5em] text-[14px] text-stone">
                  {c.note ?? ""}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mx-auto mt-10 flex max-w-[1360px] flex-wrap items-center justify-between gap-6 px-5 md:px-8">
        <Link
          href="/what-we-ship"
          className="group inline-flex h-12 items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium transition-colors hover:border-gold hover:text-gold-light"
        >
          Search what you can send
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            strokeWidth={1.75}
          />
        </Link>
        <p className="text-[15px] text-stone">
          And more: {CATEGORIES.slice(12).map((c) => c.name.toLowerCase()).join(", ")}.
        </p>
      </div>
    </section>
  );
}
