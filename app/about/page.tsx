import type { Metadata } from "next";
import { Timeline } from "@/components/about/timeline";
import { Band, CloseBand, CustomerQuote, PageIntro, PickupList, ProofRow } from "@/components/page-kit";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { NAME, PICKUP_LINE, SINCE } from "@/lib/business";
import { review } from "@/lib/reviews";

export const metadata: Metadata = {
  title: `About · ${NAME}`,
  description: `Founded in Mysore in ${SINCE} by Prasanna C.R. and Sunil Kumar T.: international courier with a personal touch.`,
};

const FOUNDERS = [
  { name: "Prasanna C.R.", role: "Co-founder" },
  { name: "Sunil Kumar T.", role: "Co-founder" },
];

const KNOWN_FOR = ["Caring, personal service", "Gentle packing", "Regular updates from pickup to delivery"];

const NOTICED = [
  { theme: "They come to you", review: review("Sarah L.") },
  { theme: "You hear how it’s going", review: review("Chandala N.") },
  { theme: "It arrives in one piece", review: review("Afreen K.") },
];

export default function AboutPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/about" />
        <PageIntro
          label="About"
          title={
            <>
              A Mysore courier, <em className="font-normal text-teal">since {SINCE}.</em>
            </>
          }
          lead="International shipping with a more personal touch: you hand over what you want to send, and we take care of everything in between."
        />

        <section className="mx-auto max-w-[1360px] px-5 pb-20 md:px-8 md:pb-28">
          <ProofRow />
        </section>

        <Band id="story" label="Our story" title="Two couriers who started their own firm">
          <div className="flex max-w-[54ch] flex-col gap-5 text-lg leading-relaxed text-ivory/80">
            <p>
              Honnaruti International Courier was founded in Mysore in {SINCE} by Prasanna C.R. and Sunil Kumar T. Before
              starting Honnaruti, both worked at Overnight Express Limited, where they gained hands-on experience in the
              courier business. They set up their own firm to offer international shipping with a more personal touch.
            </p>
            <p>
              Since then, Honnaruti has served 4,000+ happy customers and delivered 10,000+ parcels worldwide. Customers
              simply hand over what they want to send. From doorstep pickup to final delivery abroad, the team takes care
              of everything in between: careful bubble-wrap packing of every item, customs paperwork, and day-to-day
              updates on where the parcel is. Most parcels reach their destination within the promised time.
            </p>
          </div>
        </Band>

        <Band id="people" label="The people" title="Who you’ll deal with" intro="The two founders still answer the phones themselves.">
          <ul className="grid gap-4 sm:grid-cols-2">
            {FOUNDERS.map((f) => (
              <li key={f.name} className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
                <p className="font-mono text-[12px] text-teal">{f.role}</p>
                <p className="mt-3 font-display text-[1.75rem] leading-tight">{f.name}</p>
                <p className="mt-2 text-[15px] text-stone">Formerly at Overnight Express Limited</p>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="known" label="Known for" title="What we’re known for">
          <ul className="flex flex-col divide-y divide-ivory/10 border-y border-ivory/10">
            {KNOWN_FOR.map((k, i) => (
              <li key={k} className="flex items-baseline gap-5 py-5">
                <span className="font-display text-xl text-teal italic">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight">{k}</span>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="noticed" label="In customers’ words" title="What people notice" intro="Three things that come up again and again in Google reviews.">
          <ul className="flex flex-col gap-6">
            {NOTICED.map((n) => (
              <li key={n.theme}>
                <h3 className="mb-3 font-display text-[1.5rem] leading-tight">{n.theme}</h3>
                <CustomerQuote review={n.review} />
              </li>
            ))}
          </ul>
        </Band>

        <Band id="timeline" label={`Since ${SINCE}`} title="The story so far">
          <Timeline
            items={[
              {
                year: String(SINCE),
                title: "Honnaruti starts in Mysore",
                body: "Prasanna C.R. and Sunil Kumar T. leave Overnight Express Limited to set up their own international courier.",
              },
              {
                year: "Today",
                title: "10,000+ parcels, 4,000+ customers",
                body: "Shipping from Mysore to 200+ countries by air.",
              },
            ]}
          />
        </Band>

        <Band id="area" label="Pickup" title="Where we collect from" intro={PICKUP_LINE}>
          <PickupList />
        </Band>

        <CloseBand
          title={
            <>
              Talk to <em className="font-normal text-teal">us.</em>
            </>
          }
          cta="Contact details"
          href="/contact"
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
