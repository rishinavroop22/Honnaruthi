import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { NAV } from "@/lib/nav";
import { ADDRESS, EMAIL, GST, HOURS, LANGUAGES, LEGAL_NAME, NAME, PEOPLE, PROOF, PROOF_SINCE, SINCE } from "@/lib/business";
import { WhatsAppQuote } from "@/components/whatsapp";

/** Closing call-to-action band plus the site footer. */
export function SiteFooter({ cta = true }: { cta?: boolean }) {
  return (
    <footer className="border-t border-ivory/10 bg-night text-ivory">
      {cta && (
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[13px] text-teal">Mysore · since {SINCE}</p>
            <h2 className="mt-5 max-w-[15ch] font-display text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.02em]">
              Something to send <em className="font-normal text-teal">home?</em>
            </h2>
            <p className="mt-6 max-w-[44ch] text-[16px] leading-relaxed text-ivory/70">
              No price lists: rates depend on weight and destination, so tell us what you’re sending and we’ll quote it for free.
            </p>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-5 lg:items-end">
            <WhatsAppQuote className="h-13 px-7" />
            <Link href="/quote" className="text-[15px] text-ivory/70 underline-offset-4 transition-colors hover:text-teal hover:underline">
              Or fill in the quote form
            </Link>
            <div className="flex flex-col gap-2 lg:items-end">
              <p className="text-[15px] text-stone">Or call us</p>
              {PEOPLE.flatMap((person) =>
                person.phones.map((p) => (
                  <a
                    key={p.href}
                    href={p.href}
                    className="inline-flex items-center gap-2.5 font-mono text-[17px] text-ivory transition-colors hover:text-teal"
                  >
                    <Phone aria-hidden className="size-4 text-teal" strokeWidth={1.5} />
                    {p.display}
                    <span className="font-sans text-[13px] text-stone">{person.name}</span>
                  </a>
                )),
              )}
              <p className="mt-1 text-[14px] text-stone">{LANGUAGES}</p>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-ivory/10">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-12 md:grid-cols-12 md:px-8">
          <div className="md:col-span-5">
            <Link href="/" className="flex w-fit items-center gap-3" aria-label={`${NAME}, home`}>
              <Image src="/brand/logo-mark-dark.jpg" alt="" width={40} height={40} className="size-10 rounded-[2px]" />
              <span className="font-display text-[1.375rem] font-medium tracking-[0.02em]">Honnaruti</span>
            </Link>
            <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed text-stone">
              International courier from Mysore since {SINCE}. Picked up from your home, packed with care and flown abroad.
            </p>
            <p className="mt-4 font-mono text-[13px] text-ivory/70">
              {PROOF.map((p) => `${p.value} ${p.label}`).join(" · ")} · {PROOF_SINCE}
            </p>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <ul className="flex flex-col gap-3 text-[15px]">
              {[
                ...NAV,
                { label: "Send abroad", href: "/services/send-abroad" },
                { label: "Packing & compliance", href: "/packing-and-compliance" },
                { label: "Track your parcel", href: "/track" },
                { label: "Quote form", href: "/quote" },
              ].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-ivory/70 transition-colors hover:text-teal">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <address className="flex flex-col gap-4 text-[15px] not-italic md:col-span-4">
            <a href={ADDRESS.maps} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 text-ivory/80 transition-colors hover:text-teal">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={1.5} />
              <span>{ADDRESS.oneLine}</span>
            </a>
            <a href={`mailto:${EMAIL}`} className="flex gap-2.5 break-all text-ivory/80 transition-colors hover:text-teal">
              <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={1.5} />
              {EMAIL}
            </a>
            <p className="text-stone">
              {HOURS.open}
              <br />
              {HOURS.closed}
            </p>
          </address>
        </div>
        <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-x-8 gap-y-2 border-t border-ivory/10 px-5 py-6 font-mono text-[12px] text-stone md:px-8">
          <span>
            © {NAME} ({LEGAL_NAME})
          </span>
          <span>GST {GST}</span>
        </div>
      </div>
    </footer>
  );
}
