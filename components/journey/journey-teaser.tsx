import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CHAPTERS, type ChapterId } from "@/lib/journey/chapters";
import { ChapterFilm } from "./chapter-film";

const STEPS: ChapterId[] = ["quote", "paperwork", "air", "delivered"];

/**
 * Homepage section 4: four steps of The Journey as 3D cards (PAGE_ARCHITECTURE.md, Home).
 * Each card shows a still from the step's footage and plays it on hover or with its play button.
 */
export function JourneyTeaser() {
  return (
    <section aria-labelledby="journey-teaser-title" className="border-t border-ivory/10 bg-night py-24 text-ivory md:py-32">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[13px] text-gold">From pickup to doorstep</p>
            <h2
              id="journey-teaser-title"
              className="mt-5 max-w-[16ch] font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[1] font-medium tracking-[-0.02em]"
            >
              Follow one parcel, <em className="font-normal text-gold">door to door.</em>
            </h2>
          </div>
          <Link
            href="/journey"
            className="group inline-flex h-12 w-fit items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium transition-colors hover:border-gold hover:text-gold-light"
          >
            See the whole journey
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>

      <ol className="mx-auto mt-14 flex max-w-[1360px] snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {STEPS.map((id) => {
          const index = CHAPTERS.findIndex((c) => c.id === id);
          const chapter = CHAPTERS[index];
          return (
            <li key={id} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
              <Link href={`/journey#${id}`} className="group flex h-full flex-col">
                <ChapterFilm id={id} mode="hover" label={chapter.label} className="aspect-[4/3]" />
                <div className="flex flex-1 flex-col pt-6">
                  <p className="flex items-baseline gap-3">
                    <span className="font-display text-2xl leading-none text-gold italic">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-[12px] text-stone">{chapter.label}</span>
                  </p>
                  <h3 className="mt-3 font-display text-[1.625rem] leading-tight font-medium">{chapter.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ivory/70">{chapter.body}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-medium text-gold transition-colors group-hover:text-gold-light">
                    Open this step
                    <ArrowRight
                      className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      strokeWidth={1.75}
                    />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

    </section>
  );
}
