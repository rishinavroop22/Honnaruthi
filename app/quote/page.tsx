import { Suspense } from "react";
import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote/quote-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PhoneLinks } from "@/components/page-kit";
import { HOURS, LANGUAGES, NAME } from "@/lib/business";

export const metadata: Metadata = {
  title: `Get a free quote · ${NAME}`,
  description: "Tell us what you're sending and where it's going, and send it to us on WhatsApp for a free quote.",
};

export default function QuotePage() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader current="/quote" />
        <div className="mx-auto grid max-w-[1360px] gap-14 px-5 pt-14 pb-24 md:px-8 md:pt-20 md:pb-32 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="font-mono text-[13px] text-gold">Get a quote</p>
            <h1 className="mt-5 max-w-[12ch] font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.98] font-medium tracking-[-0.02em]">
              What’s going, and{" "}
              <em className="font-normal text-gold">where?</em>
            </h1>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-stone">
              Four short steps, then it opens WhatsApp with your request filled in. A rough weight is fine, and quotes are free.
            </p>
            <div className="mt-10 border-t border-ivory/10 pt-6">
              <p className="text-[15px] text-ivory/70">
                Rather talk it through?
              </p>
              <PhoneLinks className="mt-3" />
              <p className="mt-4 text-[14px] text-stone">
                {LANGUAGES} Or walk in: {HOURS.open}.
              </p>
            </div>
          </div>
          <div className="w-full max-w-[560px] lg:col-span-7 lg:justify-self-end">
            <Suspense fallback={<div aria-hidden className="h-[520px] rounded-[3px] border border-ivory/10 bg-night-2" />}>
              <QuoteForm />
            </Suspense>
          </div>
        </div>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
