"use client";

import { MotionConfig, motion } from "motion/react";
import { Quote, Star } from "lucide-react";
import { FEATURED, REVIEWED_DESTINATIONS, REVIEWS, type Review } from "@/lib/reviews";
import { ADDRESS, SINCE } from "@/lib/business";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

function Stars({ n, className }: { n: number; className?: string }) {
  return (
    <span role="img" aria-label={`${n} out of 5 stars`} className={cn("flex gap-1", className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          strokeWidth={1.5}
          className={cn("size-3.5", i < n ? "fill-teal text-teal" : "fill-transparent text-ivory/25")}
        />
      ))}
    </span>
  );
}

function Byline({ r }: { r: Review }) {
  return (
    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="font-medium text-ivory">{r.name}</span>
      <span className="font-mono text-[12px] text-stone">{r.route}</span>
    </figcaption>
  );
}

/** Homepage section 5: Since 2017, and real Google reviews (lib/reviews.ts). */
export function Reviews() {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="reviews-title" className="border-t border-ivory/10 bg-night py-24 text-ivory md:py-32">
        <div className="mx-auto grid max-w-[1360px] gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="font-mono text-[13px] text-teal">Since {SINCE} · Google reviews</p>
            <h2
              id="reviews-title"
              className="mt-5 max-w-[14ch] font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1] font-medium tracking-[-0.02em]"
            >
              Packed with care, <em className="font-normal text-teal">in their words.</em>
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-stone">
              What customers wrote on Google once their parcels arrived. Long reviews are shortened where you see “…”;
              nothing is reworded.
            </p>
            <p className="mt-8 font-mono text-[12px] leading-relaxed text-stone">
              Delivered to, in these reviews:
              <span className="mt-2 block text-[13px] text-ivory/80">{REVIEWED_DESTINATIONS.join(" · ")}</span>
            </p>
          </div>

          <motion.figure
            className="relative lg:col-span-7 lg:pt-3"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease }}
          >
            <Quote aria-hidden strokeWidth={1} className="size-12 -translate-x-1 text-teal/60 md:size-14" />
            <blockquote className="mt-5 font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.25] text-ivory">
              {FEATURED.quote}
            </blockquote>
            <div className="mt-8 border-t border-teal/25 pt-5">
              <Stars n={FEATURED.stars} className="mb-3" />
              <Byline r={FEATURED} />
            </div>
          </motion.figure>
        </div>

        <ul className="mx-auto mt-20 max-w-[1360px] columns-1 gap-5 px-5 md:columns-2 md:px-8 lg:columns-3">
          {REVIEWS.map((r, i) => (
            <motion.li
              key={r.name}
              className="mb-5 break-inside-avoid"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease, delay: (i % 3) * 0.08 }}
            >
              <figure className="rounded-[3px] border border-ivory/10 bg-night-2 p-6 transition-colors duration-300 hover:border-teal/40 md:p-7">
                <Stars n={r.stars} />
                <blockquote className="mt-4 text-[15px] leading-relaxed text-ivory/85">“{r.quote}”</blockquote>
                <div className="mt-6 border-t border-ivory/10 pt-4">
                  <Byline r={r} />
                </div>
              </figure>
            </motion.li>
          ))}
        </ul>

        <p className="mx-auto mt-6 max-w-[1360px] px-5 font-mono text-[12px] text-stone/80 md:px-8">
          From Google reviews of International Courier and Cargo, Mysore.{" "}
          <a href={ADDRESS.maps} target="_blank" rel="noopener noreferrer" className="text-teal underline decoration-teal/50 underline-offset-4 hover:decoration-teal">
            See all reviews on Google
          </a>
        </p>
      </section>
    </MotionConfig>
  );
}
