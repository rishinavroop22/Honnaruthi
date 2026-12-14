import type { Metadata } from "next";
import { Ban, FileText, ShieldCheck } from "lucide-react";
import { Band, CloseBand, CustomerQuote, PageIntro, TextLink } from "@/components/page-kit";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CARRIERS, DOCUMENTS, GST, NAME, NOT_ALLOWED, PACKING } from "@/lib/business";
import { review } from "@/lib/reviews";

export const metadata: Metadata = {
  title: `Packing & compliance · ${NAME}`,
  description: "Bubble wrap and strong boxes, packed at your door. What can't be sent, and which documents you'll need.",
};

/** What customers describe at pickup, each backed by a review. */
const AT_PICKUP = [
  { title: "Boxes and materials come with us", by: "pkrishma" },
  { title: "Taped, sealed and clearly labelled", by: "Sreekanth G." },
];

export default function PackingPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/packing-and-compliance" />
        <PageIntro
          label="Packing & compliance"
          title={
            <>
              Packed to arrive <em className="font-normal text-teal">the way it left.</em>
            </>
          }
          lead="How parcels are packed, what can’t be sent, and which documents you’ll need, so nothing surprises you."
        />

        <Band id="packing" label="Packing" title="Bubble wrap, strong boxes, at your door">
          <p className="max-w-[56ch] text-lg leading-relaxed text-ivory/85">{PACKING}</p>
          <h3 className="mt-12 font-mono text-[13px] text-teal">What customers see at pickup</h3>
          <ul className="mt-4 flex flex-col gap-6">
            {AT_PICKUP.map((p) => (
              <li key={p.title}>
                <p className="mb-3 font-display text-[1.5rem] leading-tight">{p.title}</p>
                <CustomerQuote review={review(p.by)} />
              </li>
            ))}
          </ul>
        </Band>

        <Band id="not-allowed" label="Not allowed" title="What we can’t ship" intro="Batteries and magnets also rule out appliances that contain them.">
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {NOT_ALLOWED.map((item) => (
              <li key={item} className="flex items-center gap-4 border-b border-ivory/10 py-5">
                <Ban aria-hidden className="size-5 shrink-0 text-teal" strokeWidth={1.5} />
                <span className="font-display text-[1.5rem] leading-tight">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <TextLink href="/what-we-ship">See what we can ship</TextLink>
          </div>
        </Band>

        <Band id="documents" label="Documents" title="What you’ll need" intro="We prepare all the customs paperwork. You only provide these.">
          <ul className="divide-y divide-ivory/10 border-y border-ivory/10">
            {DOCUMENTS.map((d) => (
              <li key={d.what} className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <span className="flex items-center gap-3 font-display text-[1.5rem] leading-tight">
                  <FileText aria-hidden className="size-5 shrink-0 text-teal" strokeWidth={1.5} />
                  {d.what}
                </span>
                <span className="text-[17px] leading-relaxed text-ivory/80">{d.need}</span>
              </li>
            ))}
          </ul>
          <CustomerQuote review={review("Chandala N.")} className="mt-8" />
        </Band>

        <Band id="cover" label="Cover" title="Insurance">
          <div className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
            <p className="flex items-center gap-2 font-mono text-[13px] text-teal">
              <ShieldCheck aria-hidden className="size-4" strokeWidth={1.5} /> Available on request
            </p>
            <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-ivory/85">
              Ask for shipment insurance when you get your quote.
            </p>
          </div>
        </Band>

        <Band id="registrations" label="Registrations" title="Registrations and partners">
          <dl className="divide-y divide-ivory/10 border-y border-ivory/10">
            <div className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="text-stone">GST number</dt>
              <dd className="font-mono text-[17px]">{GST}</dd>
            </div>
            <div className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="text-stone">Carrier partners</dt>
              <dd className="text-[17px]">{CARRIERS.map((c) => c.name).join(", ")}, plus our own delivery network</dd>
            </div>
          </dl>
        </Band>

        <CloseBand
          title={
            <>
              Ask about <em className="font-normal text-teal">your item.</em>
            </>
          }
          message="Hello Honnaruti, can I send this item abroad? "
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
