import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LostParcel } from "@/components/not-found/lost-parcel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppQuote } from "@/components/whatsapp";
import { NAME } from "@/lib/business";

export const metadata: Metadata = {
  title: `Page not found · ${NAME}`,
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <main className="bg-night text-ivory">
        <SiteHeader />
        <section className="mx-auto grid max-w-[1360px] gap-12 px-5 pt-16 pb-24 md:px-8 md:pt-24 md:pb-32 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono text-[13px] text-teal">Page not found</p>
            <h1 className="mt-5 font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.98] font-medium tracking-[-0.02em]">
              This parcel took <em className="font-normal text-teal">a wrong turn.</em>
            </h1>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-stone">
              The page you were looking for isn’t here. Let’s get you back on the route.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium text-ivory transition-colors hover:border-teal hover:text-teal-light"
              >
                <ArrowLeft className="size-4" strokeWidth={1.75} /> Back to the homepage
              </Link>
              <WhatsAppQuote />
            </div>
          </div>
          <div className="lg:col-span-6">
            <LostParcel className="w-full" />
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
