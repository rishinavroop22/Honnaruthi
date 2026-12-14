import { Suspense } from "react";
import type { Metadata } from "next";
import { Ban } from "lucide-react";
import { CloseBand } from "@/components/page-kit";
import { Catalogue } from "@/components/ship/catalogue";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORIES, NAME, NOT_ALLOWED } from "@/lib/business";

export const metadata: Metadata = {
  title: `What we ship · ${NAME}`,
  description:
    "Medicines, food, sweets, spices, clothes, utensils, brass idols and more, sent abroad from Mysore. Search what you can send.",
};


export default function WhatWeShipPage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/what-we-ship" />

        <section className="mx-auto max-w-[1360px] px-5 pt-14 pb-12 md:px-8 md:pt-20 md:pb-16">
          <p className="font-mono text-[13px] text-gold">What we ship</p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="max-w-[13ch] font-display text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[0.98] font-medium tracking-[-0.02em]">
              Can I send <em className="font-normal text-gold">this?</em>
            </h1>
            <p className="max-w-[42ch] text-lg leading-relaxed text-stone">
              Search or filter the {CATEGORIES.length} kinds of things we send
              most. Each country has its own rules, so we confirm what your
              destination allows before anything is packed.
            </p>
          </div>
        </section>

        <Suspense
          fallback={<div className="mx-auto h-[640px] max-w-[1360px]" />}
        >
          <Catalogue />
        </Suspense>

        <section
          aria-labelledby="cannot-title"
          className="mx-auto mt-24 grid max-w-[1360px] gap-10 px-5 md:mt-32 md:px-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="font-mono text-[13px] text-gold">Not allowed</p>
            <h2
              id="cannot-title"
              className="mt-5 font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.02em]"
            >
              What we can’t ship
            </h2>
          </div>
          <div className="lg:col-span-7">
            <ul className="divide-y divide-ivory/10 border-y border-ivory/10">
              {NOT_ALLOWED.map((item) => (
                <li key={item} className="flex items-center gap-4 py-5">
                  <Ban
                    aria-hidden
                    className="size-5 text-gold"
                    strokeWidth={1.5}
                  />
                  <span className="font-display text-[1.5rem] leading-tight">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-[12px] text-stone/80">
              Batteries and magnets include those inside appliances. Not sure about something? Ask us before you pack it.
            </p>
          </div>
        </section>

        <div className="mt-24 md:mt-32">
          <CloseBand
            title={
              <>
                Not sure? <em className="font-normal text-gold">Ask us.</em>
              </>
            }
            message="Hello Honnaruti, can I send this item abroad? "
          />
        </div>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
