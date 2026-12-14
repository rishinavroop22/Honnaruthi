import Image from "next/image";
import Link from "next/link";
import { HeaderShell } from "@/components/header-shell";
import { WhatsAppQuote } from "@/components/whatsapp";
import { MobileMenu } from "@/components/site-nav";
import { NAV } from "@/lib/nav";

/**
 * Site header, for the navy-and-teal site. Fixed to the top; `overlay` pages (the homepage
 * hero) draw under it, every other page gets a spacer so its content starts below it.
 */
export function SiteHeader({ current, overlay = false }: { current?: string; overlay?: boolean }) {
  return (
    <>
      <HeaderShell>
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 md:h-20 md:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Honnaruti International Courier, home">
            <Image
              data-logo-mark
              src="/brand/logo-mark-dark.jpg"
              alt=""
              width={40}
              height={40}
              className="size-9 rounded-[2px] md:size-10"
              priority
            />
            <span className="font-display text-[1.375rem] font-medium tracking-[0.02em] text-ivory">Honnaruti</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 text-[15px] lg:flex xl:gap-9">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current === item.href ? "page" : undefined}
                className="text-ivory/70 transition-colors hover:text-ivory aria-[current=page]:text-teal"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <WhatsAppQuote variant="outline" className="hidden h-11 px-5 text-[15px] sm:inline-flex">
              Free quote
            </WhatsAppQuote>
            <MobileMenu current={current} />
          </div>
        </div>
      </HeaderShell>
      {!overlay && <div aria-hidden className="h-16 md:h-20" />}
    </>
  );
}
