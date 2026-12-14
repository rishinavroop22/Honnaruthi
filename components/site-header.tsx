import Image from "next/image";
import Link from "next/link";
import { WhatsAppQuote } from "@/components/whatsapp";
import { MobileMenu } from "@/components/site-nav";
import { NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** Site header, for the black-and-gold site. */
export function SiteHeader({ current, className }: { current?: string; className?: string }) {
  return (
    <header className={cn("z-20", className)}>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 md:h-20 md:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Honnaruti International Courier, home">
          <Image src="/brand/logo-mark-dark.jpg" alt="" width={40} height={40} className="size-9 rounded-[2px] md:size-10" priority />
          <span className="font-display text-[1.375rem] font-medium tracking-[0.02em] text-ivory">Honnaruti</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-[15px] lg:flex xl:gap-9">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current === item.href ? "page" : undefined}
              className="text-ivory/70 transition-colors hover:text-ivory aria-[current=page]:text-gold"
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
    </header>
  );
}
