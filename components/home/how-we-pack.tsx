import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ChapterFilm } from "@/components/journey/chapter-film";
import { INCLUDED, PACKING, SERVICES } from "@/lib/business";
import { PackedBox } from "@/components/home/packed-box";

/** Homepage: how we pack, and what comes with every shipment (owner's brief). */
export function HowWePack() {
  return (
    <section
      aria-labelledby="pack-title"
      className="border-t border-ivory/10 bg-night py-24 text-ivory md:py-32"
    >
      <div className="mx-auto grid max-w-[1360px] gap-12 px-5 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6">
          <ChapterFilm
            id="pickup"
            mode="hover"
            label="Pickup & packing"
            className="aspect-[4/3]"
          />
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="flex items-end justify-between gap-6">
            <p className="font-mono text-[13px] text-teal">How we pack</p>
            <PackedBox className="w-20 shrink-0 md:w-24" />
          </div>
          <h2
            id="pack-title"
            className="mt-5 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1] font-medium tracking-[-0.02em]"
          >
            Bubble wrap, strong boxes,{" "}
            <em className="font-normal text-teal">at your door.</em>
          </h2>
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-ivory/75">
            {PACKING}
          </p>

          <h3 className="mt-10 font-mono text-[13px] text-teal">
            With every shipment
          </h3>
          <ul className="mt-3 divide-y divide-ivory/10 border-y border-ivory/10">
            {INCLUDED.map((item) => (
              <li
                key={item}
                className="flex items-baseline gap-3.5 py-3.5 text-[16px]"
              >
                <Check
                  aria-hidden
                  className="size-4 shrink-0 translate-y-0.5 text-teal"
                  strokeWidth={1.75}
                />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px] text-stone">
            {SERVICES.map((s) => `${s.name}: ${s.transit}`).join(" · ")}
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            <Link
              href="/packing-and-compliance"
              className="group inline-flex items-center gap-1.5 font-medium text-teal transition-colors hover:text-teal-light"
            >
              Packing &amp; what’s not allowed
              <ArrowRight
                aria-hidden
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </Link>
            <Link
              href="/track"
              className="group inline-flex items-center gap-1.5 font-medium text-teal transition-colors hover:text-teal-light"
            >
              Track your parcel
              <ArrowRight
                aria-hidden
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
