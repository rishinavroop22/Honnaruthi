import type { Metadata } from "next";
import { RouteMap } from "@/components/global/route-map";
import { Band, CloseBand, PageIntro } from "@/components/page-kit";
import { AIRPORTS, CARRIERS, COUNTRIES, NAME, OTHER_REGIONS, POPULAR_DESTINATIONS, SERVICES } from "@/lib/business";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DELIVERIES, type Delivery } from "@/lib/deliveries";

export const metadata: Metadata = {
  title: `Where we ship · ${NAME}`,
  description: `From Mysore to ${COUNTRIES} countries by air: the USA, UK, Germany, Canada, Australia, Dubai and more.`,
};

const REGIONS: Delivery["region"][] = [
  "UK & Europe",
  "Americas",
  "Asia-Pacific",
];

export default function GlobalPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/global" />
        <PageIntro
          label="Global"
          title={
            <>
              From Mysore to{" "}
              <em className="font-normal text-gold">their door.</em>
            </>
          }
          lead={`We ship from India to ${COUNTRIES} countries, by air, to the recipient’s doorstep. Outbound only: we don’t bring parcels into India.`}
        />

        <section className="mx-auto max-w-[1360px] px-5 pb-20 md:px-8 md:pb-28">
          <RouteMap />
        </section>

        <Band id="popular" label="Most popular" title={`${COUNTRIES} countries. These most of all.`} intro={`Also: ${OTHER_REGIONS.join(", ")}.`}>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-ivory/10 bg-ivory/10 sm:grid-cols-4">
            {POPULAR_DESTINATIONS.map((d, i) => (
              <li key={d} className="flex min-h-28 flex-col justify-between bg-night p-5">
                <span className="font-mono text-[12px] text-stone">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.5rem] leading-tight">{d}</span>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="how" label="By air" title="Two speeds" intro={`Every shipment flies out from ${AIRPORTS}. Times are in working days and vary by destination.`}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SERVICES.map((sv) => (
              <li key={sv.name} className="rounded-[3px] border border-ivory/10 bg-night-2 p-7">
                <p className="font-mono text-[13px] text-gold">{sv.name}</p>
                <p className="mt-3 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight">{sv.transit}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 font-mono text-[13px] text-stone">Carried by</p>
          <p className="mt-2 font-display text-[1.75rem] leading-tight">
            {CARRIERS.map((c) => c.name).join(", ")} <span className="text-stone">and our own delivery network</span>
          </p>
        </Band>

        <Band
          id="reported"
          label="Delivered"
          title="What customers reported"
          intro="Times are each customer’s own account in a Google review, not a promise. Yours will depend on the destination and the service."
        >
          <div className="flex flex-col gap-12">
            {REGIONS.map((region) => (
              <div key={region}>
                <h3 className="font-mono text-[13px] text-gold">{region}</h3>
                <ul className="mt-3 divide-y divide-ivory/10 border-y border-ivory/10">
                  {DELIVERIES.filter((d) => d.region === region).map((d) => (
                    <li
                      key={d.by}
                      className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                    >
                      <span className="font-display text-[1.375rem] leading-tight">
                        {d.place}
                        {d.place !== d.country && (
                          <span className="text-stone">, {d.country}</span>
                        )}
                      </span>
                      <span className="col-span-2 row-start-2 text-[15px] text-ivory/80 sm:col-span-1 sm:row-start-auto">
                        {d.reported ?? "No time given"}
                      </span>
                      <span className="col-start-2 row-start-1 font-mono text-[12px] text-stone sm:col-start-auto sm:row-start-auto">
                        {d.by}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Band>

        <CloseBand
          title={
            <>
              Is your country{" "}
              <em className="font-normal text-gold">covered?</em>
            </>
          }
          message="Hello Honnaruti, I'd like a free quote. My parcel is going to: "
        />
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
