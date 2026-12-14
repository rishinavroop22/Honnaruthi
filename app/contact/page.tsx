import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { Band, CloseBand, PageIntro, PhoneLinks, PickupList, TextLink } from "@/components/page-kit";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppQuote } from "@/components/whatsapp";
import { ADDRESS, EMAIL, HOURS, LANGUAGES, NAME, PEOPLE, PICKUP_LINE } from "@/lib/business";

export const metadata: Metadata = {
  title: `Contact · ${NAME}`,
  description: `WhatsApp, call or visit ${NAME} on Diwans Road, Mysore. Monday to Saturday, 9 AM to 8 PM.`,
};

export default function ContactPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/contact" />
        <PageIntro
          label="Contact"
          title={
            <>
              Talk to a <em className="font-normal text-gold">person.</em>
            </>
          }
          lead="WhatsApp, call or walk in: about what you can send, where it can go, or a parcel already on its way."
        />

        <section className="mx-auto max-w-[1360px] px-5 pb-20 md:px-8 md:pb-28">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[3px] border border-gold/30 bg-night-2 p-7 md:p-10">
              <p className="font-mono text-[13px] text-gold">Call or WhatsApp</p>
              <PhoneLinks size="lg" className="mt-5 gap-3" />
              <p className="mt-6 text-[14px] text-stone">Every number takes calls and WhatsApp. {LANGUAGES}</p>
              <WhatsAppQuote className="mt-7" />
            </div>
            <div className="grid gap-4">
              <div className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
                <p className="flex items-center gap-2 font-mono text-[13px] text-gold">
                  <MessageCircle aria-hidden className="size-4" strokeWidth={1.5} /> WhatsApp a founder
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {PEOPLE.map((person) => (
                    <li key={person.name}>
                      <a
                        href={person.phones[0].wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-wrap items-baseline gap-x-3 transition-colors hover:text-gold"
                      >
                        <span className="font-display text-[1.375rem]">{person.name}</span>
                        <span className="font-mono text-[14px] text-stone">{person.phones[0].display}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
                <p className="flex items-center gap-2 font-mono text-[13px] text-gold">
                  <Mail aria-hidden className="size-4" strokeWidth={1.5} /> Email, for general enquiries
                </p>
                <a href={`mailto:${EMAIL}`} className="mt-4 block break-all text-[17px] transition-colors hover:text-gold">
                  {EMAIL}
                </a>
              </div>
            </div>
          </div>
        </section>

        <Band id="visit" label="Visit" title="The office" intro="Walk in for a quote, or to drop off a parcel.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
              <p className="flex items-center gap-2 font-mono text-[13px] text-gold">
                <MapPin aria-hidden className="size-4" strokeWidth={1.5} /> Address
              </p>
              <address className="mt-4 text-[17px] leading-relaxed not-italic">
                {ADDRESS.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <a
                href={ADDRESS.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex font-medium text-gold transition-colors hover:text-gold-light"
              >
                Open in Google Maps
              </a>
            </div>
            <div className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
              <p className="flex items-center gap-2 font-mono text-[13px] text-gold">
                <Clock aria-hidden className="size-4" strokeWidth={1.5} /> Opening hours
              </p>
              <p className="mt-4 text-[17px] leading-relaxed">{HOURS.open}</p>
              <p className="mt-1 text-[17px] text-stone">{HOURS.closed}</p>
            </div>
          </div>
        </Band>

        <Band id="pickup" label="Pickup" title="We come to you" intro={`${PICKUP_LINE} Call to book a date and time slot.`}>
          <PickupList />
        </Band>

        <Band id="price" label="Prices" title="Want a price?">
          <p className="max-w-[52ch] text-lg leading-relaxed text-ivory/80">
            We don’t publish rates: they depend on weight, destination and current conditions, and they change often.
            Message us on WhatsApp for a free quote, or fill in the short quote form and send it from there.
          </p>
          <div className="mt-6">
            <TextLink href="/quote">Open the quote form</TextLink>
          </div>
        </Band>

        <CloseBand
          title={
            <>
              Not sure what you can <em className="font-normal text-gold">send?</em>
            </>
          }
          cta="See what we ship"
          href="/what-we-ship"
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
