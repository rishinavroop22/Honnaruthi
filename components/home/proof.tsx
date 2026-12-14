import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProofRow } from "@/components/page-kit";
import { COUNTRIES, OTHER_REGIONS, POPULAR_DESTINATIONS } from "@/lib/business";

/** Homepage: the confirmed figures and the most popular destinations (owner's brief). */
export function Proof() {
  return (
    <section
      aria-labelledby="proof-title"
      className="border-t border-ivory/10 bg-night py-24 text-ivory md:py-32"
    >
      <div className="mx-auto grid max-w-[1360px] gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <p className="font-mono text-[13px] text-gold">Where parcels go</p>
          <h2
            id="proof-title"
            className="mt-5 max-w-[14ch] font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1] font-medium tracking-[-0.02em]"
          >
            {COUNTRIES.replace("+", "")}
            <span className="font-sans font-light text-gold">
              +
            </span> countries,{" "}
            <em className="font-normal text-gold">by air.</em>
          </h2>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-stone">
            From our Mysore office to the recipient’s doorstep abroad. These are
            the places families send to most.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <ol className="border-t border-ivory/10">
            {POPULAR_DESTINATIONS.map((d, i) => (
              <li
                key={d}
                className="flex items-baseline gap-5 border-b border-ivory/10 py-4 md:py-5"
              >
                <span className="w-8 font-mono text-[12px] text-stone">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-[clamp(1.625rem,3vw,2.375rem)] leading-tight">
                  {d}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[15px] leading-relaxed text-stone">
            Also {OTHER_REGIONS.join(", ")}, and many more.
          </p>
          <Link
            href="/global"
            className="group mt-6 inline-flex items-center gap-1.5 font-medium text-gold transition-colors hover:text-gold-light"
          >
            Where we ship
            <ArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={1.75}
            />
          </Link>
        </div>
        <ProofRow className="mt-6 lg:col-span-12 lg:mt-10" />
      </div>
    </section>
  );
}
