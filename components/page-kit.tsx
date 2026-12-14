import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Phone, Star } from "lucide-react";
import { LANGUAGES, PEOPLE, PICKUP, PROOF, SINCE } from "@/lib/business";
import { WhatsAppQuote } from "@/components/whatsapp";
import type { Review } from "@/lib/reviews";
import { cn } from "@/lib/utils";

/** Shared building blocks for the inner pages (About, Global, Contact, Send Abroad, Packing). */

export function PageIntro({
  label,
  title,
  lead,
}: {
  label: string;
  title: ReactNode;
  lead: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[1360px] px-5 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24">
      <p className="font-mono text-[13px] text-teal">{label}</p>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="max-w-[14ch] font-display text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[0.98] font-medium tracking-[-0.02em]">
          {title}
        </h1>
        <p className="max-w-[44ch] text-lg leading-relaxed text-stone">
          {lead}
        </p>
      </div>
    </section>
  );
}

/** A titled band: heading on the left, content on the right (stacked on phones). */
export function Band({
  id,
  label,
  title,
  intro,
  children,
}: {
  id: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-ivory/10">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[13px] text-teal">{label}</p>
          <h2
            id={id}
            className="mt-4 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.04] font-medium tracking-[-0.02em]"
          >
            {title}
          </h2>
          {intro && (
            <p className="mt-5 max-w-[40ch] leading-relaxed text-stone">
              {intro}
            </p>
          )}
        </div>
        <div className="lg:col-span-7 lg:col-start-6">{children}</div>
      </div>
    </section>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span role="img" aria-label={`${n} out of 5 stars`} className="flex gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          strokeWidth={1.5}
          className={cn(
            "size-3.5",
            i < n ? "fill-teal text-teal" : "fill-transparent text-ivory/25",
          )}
        />
      ))}
    </span>
  );
}

/** One customer's words, from lib/reviews.ts. */
export function CustomerQuote({
  review,
  className,
}: {
  review: Review;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "rounded-[3px] border border-ivory/10 bg-night-2 p-6 md:p-7",
        className,
      )}
    >
      <Stars n={review.stars} />
      <blockquote className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ivory/85">
        “{review.quote}”
      </blockquote>
      <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-ivory/10 pt-4">
        <span className="font-medium">{review.name}</span>
        <span className="font-mono text-[12px] text-stone">
          Google review · {review.route}
        </span>
      </figcaption>
    </figure>
  );
}

/** Every number takes calls and WhatsApp; each is labelled with who answers it. */
export function PhoneLinks({
  className,
  size = "md",
}: {
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {PEOPLE.flatMap((person) =>
        person.phones.map((p) => (
          <li key={p.href}>
            <a
              href={p.href}
              className={cn(
                "inline-flex flex-wrap items-baseline gap-x-2.5 font-mono transition-colors hover:text-teal",
                size === "lg" ? "text-[clamp(1.375rem,2.6vw,1.875rem)]" : "text-[17px]",
              )}
            >
              <Phone
                aria-hidden
                className={cn("self-center text-teal", size === "lg" ? "size-5" : "size-4")}
                strokeWidth={1.5}
              />
              {p.display}
              <span className="font-sans text-[13px] text-stone">{person.name}</span>
            </a>
          </li>
        )),
      )}
    </ul>
  );
}

/** The two confirmed figures plus the year, in one row. */
export function ProofRow({ className }: { className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3", className)}>
      {PROOF.map((p) => (
        <div key={p.label} className="flex flex-col border-t border-teal/40 pt-4">
          <dt className="order-2 mt-2 text-[15px] text-stone">{p.label}</dt>
          <dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-medium text-ivory">
            {p.value.replace("+", "")}
            {p.value.endsWith("+") && <span className="ml-1 align-[0.35em] font-sans text-[0.5em] font-light text-teal">+</span>}
          </dd>
        </div>
      ))}
      <div className="col-span-2 border-t border-teal/40 pt-4 sm:col-span-1">
        <dt className="sr-only">Since</dt>
        <dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-medium text-teal italic">{SINCE}</dd>
        <dd className="mt-2 text-[15px] text-stone">Serving customers since</dd>
      </div>
    </dl>
  );
}

/** Pickup areas and terms, from the brief. */
export function PickupList({ className }: { className?: string }) {
  return (
    <ul className={cn("divide-y divide-ivory/10 border-y border-ivory/10", className)}>
      {PICKUP.map((p) => (
        <li key={p.city} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
          <span className="font-display text-[1.5rem] leading-tight">{p.city}</span>
          <span className={cn("text-[15px]", p.terms === "Free" ? "font-medium text-teal" : "text-stone")}>{p.terms}</span>
        </li>
      ))}
    </ul>
  );
}

export function AccentLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 w-fit items-center gap-2 rounded-[2px] bg-teal px-6 font-medium text-night transition-colors hover:bg-teal-light",
        className,
      )}
    >
      {children}
      <ArrowRight
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
        strokeWidth={1.75}
      />
    </Link>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 font-medium text-teal transition-colors hover:text-teal-light"
    >
      {children}
      <ArrowRight
        aria-hidden
        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
        strokeWidth={1.75}
      />
    </Link>
  );
}

/** Closing band: a question, the WhatsApp quote button, a secondary link and the phone numbers. */
export function CloseBand({
  title,
  cta,
  href,
  message,
}: {
  title: ReactNode;
  cta?: string;
  href?: string;
  message?: string;
}) {
  return (
    <section className="mx-auto max-w-[1360px] px-5 pb-24 md:px-8 md:pb-32">
      <div className="grid gap-8 rounded-[3px] border border-teal/30 bg-night-2 p-7 md:p-12 lg:grid-cols-12 lg:items-center">
        <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.02em] lg:col-span-7">
          {title}
        </h2>
        <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
          <WhatsAppQuote message={message} />
          {cta && href && <TextLink href={href}>{cta}</TextLink>}
          <PhoneLinks className="lg:items-end" />
          <p className="text-[14px] text-stone">{LANGUAGES}</p>
        </div>
      </div>
    </section>
  );
}
