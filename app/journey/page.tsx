import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JourneyStory } from "@/components/journey/journey-story";

export const metadata: Metadata = {
  title: "How it works · Honnaruti International Courier",
  description:
    "Follow one parcel from doorstep pickup in Mysore to delivery at your family's door abroad.",
};

export default function JourneyPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/journey" />

        <JourneyStory />

        {/* Close */}
        <section className="border-t border-gold/25">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-8 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-8 md:py-28">
            <h2 className="max-w-[16ch] font-display text-[clamp(2.25rem,4.6vw,4rem)] leading-[1] font-medium tracking-[-0.02em]">
              Ready when your <em className="font-normal text-gold">parcel</em>{" "}
              is.
            </h2>
            <Link
              href="/quote"
              className="inline-flex h-12 w-fit items-center gap-2 rounded-[2px] bg-gold px-6 font-medium text-night transition-colors hover:bg-gold-light"
            >
              Start my shipment{" "}
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
