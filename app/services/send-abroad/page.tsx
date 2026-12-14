import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { Band, CloseBand, CustomerQuote, PageIntro, PickupList, TextLink } from "@/components/page-kit";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AIRPORTS, COUNTRIES, INCLUDED, NAME, PICKUP_LINE, SERVICES } from "@/lib/business";
import { CHAPTERS } from "@/lib/journey/chapters";
import { review } from "@/lib/reviews";

export const metadata: Metadata = {
  title: `Send abroad · ${NAME}`,
  description: `Doorstep pickup and packing in Mysore, customs paperwork handled, and delivery by air to ${COUNTRIES} countries.`,
};

const link = "text-gold underline underline-offset-4";

const FAQ = [
  {
    q: "How much does it cost?",
    a: (
      <>
        We don’t publish prices: rates depend on weight, destination and current conditions, and they change often.
        Message us on WhatsApp, call, or walk in to the Mysore office for a free quote.
      </>
    ),
  },
  {
    q: "Do you collect from home?",
    a: (
      <>
        Yes, in our own goods vehicle. Pickup is free across Mysore city, and available from Bangalore, Coorg / Madikeri
        and Mandya, where charges apply. Call to book a date and time slot.
      </>
    ),
  },
  {
    q: "What can I send?",
    a: (
      <>
        Food items, clothes, utensils, medicines, samples and household items, among others. We also help with home
        shifting.{" "}
        <Link href="/what-we-ship" className={link}>
          Search the list
        </Link>{" "}
        or see{" "}
        <Link href="/packing-and-compliance" className={link}>
          what isn’t allowed
        </Link>
        .
      </>
    ),
  },
  {
    q: "How long does it take?",
    a: (
      <>
        Express takes 4 to 5 working days and Economy 10 to 12 working days, depending on the destination. Every
        shipment goes by air, from {AIRPORTS}.
      </>
    ),
  },
  {
    q: "Will I know where my parcel is?",
    a: (
      <>
        Yes. You get a DHL, FedEx or UPS tracking number that works on the carrier’s own website, and we send you
        day-to-day updates.{" "}
        <Link href="/track" className={link}>
          Track your parcel
        </Link>
        .
      </>
    ),
  },
  {
    q: "Which documents do I need?",
    a: (
      <>
        Only address proof. Medicines need a few more: a prescription, doctor’s letter, medical store bill, visa and
        passport. We prepare all the customs paperwork.
      </>
    ),
  },
  {
    q: "Can you bring a parcel to India for me?",
    a: <>No. We only send parcels from India to other countries.</>,
  },
];

export default function SendAbroadPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/services/send-abroad" />
        <PageIntro
          label="Send abroad"
          title={
            <>
              Send it abroad, <em className="font-normal text-gold">from home.</em>
            </>
          }
          lead={`We collect from your door, pack it there, handle the paperwork and fly it to ${COUNTRIES} countries.`}
        />

        <Band id="steps" label="How it works" title="Seven steps, door to door" intro="Each step opens its part of the journey, with video.">
          <ol className="divide-y divide-ivory/10 border-y border-ivory/10">
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <Link
                  href={`/journey#${c.id}`}
                  className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-4 transition-colors hover:text-gold-light"
                >
                  <span className="font-display text-[1.5rem] leading-none text-gold italic">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="font-display text-[1.375rem] leading-tight">{c.label}</span>
                    <span className="mt-0.5 block text-[15px] text-stone">{c.body}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-gold transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                    strokeWidth={1.75}
                  />
                </Link>
              </li>
            ))}
          </ol>
        </Band>

        <Band id="pickup" label="Pickup" title="We come to your door" intro={PICKUP_LINE}>
          <PickupList />
          <CustomerQuote review={review("pkrishma")} className="mt-8" />
        </Band>

        <Band id="options" label="Services" title="Express or Economy" intro={`All shipments go by air from ${AIRPORTS}, to the recipient’s doorstep.`}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SERVICES.map((sv) => (
              <li key={sv.name} className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
                <p className="font-mono text-[13px] text-gold">{sv.name}</p>
                <p className="mt-3 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight">{sv.transit}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-12 font-mono text-[13px] text-gold">Included with every shipment</h3>
          <ul className="mt-4 divide-y divide-ivory/10 border-y border-ivory/10">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-baseline gap-4 py-4">
                <Check aria-hidden className="size-4 shrink-0 translate-y-0.5 text-gold" strokeWidth={1.75} />
                <span className="text-[17px]">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-ivory/80">
            No price lists: every quote is free and depends on weight and destination.
          </p>
        </Band>

        <Band id="packing" label="Packing" title="Packed to arrive the way it left">
          <p className="max-w-[52ch] text-lg leading-relaxed text-ivory/80">
            Bubble wrap and strong boxes for every item, packed at your doorstep. See what can’t go and which documents
            you’ll need.
          </p>
          <div className="mt-5">
            <TextLink href="/packing-and-compliance">Packing &amp; compliance</TextLink>
          </div>
        </Band>

        <Band id="faq" label="Questions" title="Before you book">
          <div className="divide-y divide-ivory/10 border-y border-ivory/10">
            {FAQ.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-[1.375rem] leading-tight [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    aria-hidden
                    className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                    strokeWidth={1.5}
                  />
                </summary>
                <p className="max-w-[56ch] pb-6 leading-relaxed text-ivory/80">{f.a}</p>
              </details>
            ))}
          </div>
        </Band>

        <CloseBand
          title={
            <>
              Ready to send <em className="font-normal text-gold">something?</em>
            </>
          }
          cta="Or fill in the quote form"
          href="/quote"
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
