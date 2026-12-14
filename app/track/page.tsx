import type { Metadata } from "next";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Band, CloseBand, PageIntro } from "@/components/page-kit";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppQuote } from "@/components/whatsapp";
import { TransitLine } from "@/components/transit-line";
import { CARRIERS, NAME } from "@/lib/business";

export const metadata: Metadata = {
  title: `Track your parcel · ${NAME}`,
  description:
    "Track your parcel with its DHL, FedEx or UPS tracking number, or ask us for an update on WhatsApp.",
};

export default function TrackPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/track" />
        <PageIntro
          label="Track your parcel"
          title={
            <>
              Where is it <em className="font-normal text-teal">now?</em>
            </>
          }
          lead="Every shipment gets a carrier tracking number, and we send you day-to-day updates as well."
        />

        <Band
          id="carrier"
          label="Tracking number"
          title="Track it on the carrier’s site"
          intro="Your parcel’s DHL, FedEx or UPS tracking number works on that carrier’s own website. Pick the carrier on your receipt."
        >
          <ul className="grid gap-4 sm:grid-cols-3">
            {CARRIERS.map((c) => (
              <li key={c.name}>
                <a
                  href={c.track}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full min-h-40 flex-col justify-between rounded-[3px] border border-ivory/10 bg-night-2 p-6 transition-colors hover:border-teal/60"
                >
                  <span className="font-mono text-[12px] text-stone">
                    Track with
                  </span>
                  <span className="flex items-end justify-between gap-3">
                    <span className="font-display text-[2.25rem] leading-none">
                      {c.name}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 text-teal transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      strokeWidth={1.5}
                    />
                  </span>
                  <span className="sr-only"> (opens the {c.name} website)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[14px] text-stone">
            These links open each carrier’s own tracking page.
          </p>
          <TransitLine />
        </Band>

        <Band
          id="updates"
          label="From us"
          title={
            <>
              <span className="whitespace-nowrap">Day-to-day</span> updates
            </>
          }
          intro="We keep you posted on where your parcel is, from pickup until it reaches the door abroad."
        >
          <div className="rounded-[3px] border border-teal/30 bg-night-2 p-7 md:p-9">
            <p className="flex items-center gap-2 font-mono text-[13px] text-teal">
              <MessageCircle aria-hidden className="size-4" strokeWidth={1.5} />{" "}
              Ask us anytime
            </p>
            <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-ivory/85">
              Lost your tracking number, or want to know more? Message us with
              your name and destination.
            </p>
            <WhatsAppQuote
              className="mt-6"
              message="Hello Honnaruti, can I get an update on my parcel? My name: "
            >
              Ask for an update on WhatsApp
            </WhatsAppQuote>
          </div>
        </Band>

        <CloseBand
          title={
            <>
              Sending something <em className="font-normal text-teal">new?</em>
            </>
          }
          cta="How it works"
          href="/journey"
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
