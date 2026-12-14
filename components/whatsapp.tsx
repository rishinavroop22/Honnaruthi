import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { QUOTE_CTA, whatsappLink } from "@/lib/business";
import { cn } from "@/lib/utils";

const STYLES = {
  solid: "bg-gold text-night hover:bg-gold-light",
  outline: "border border-gold/70 text-gold hover:bg-gold hover:text-night",
} as const;

/**
 * The quote button. The brief sends every quote straight to WhatsApp, with a prefilled message.
 * Opens in a new tab (WhatsApp Web, or the app on a phone).
 */
export function WhatsAppQuote({
  message,
  variant = "solid",
  className,
  children = QUOTE_CTA,
}: {
  message?: string;
  variant?: keyof typeof STYLES;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-12 w-fit items-center gap-2.5 rounded-[2px] px-6 py-2.5 text-[16px] leading-snug font-medium transition-colors",
        STYLES[variant],
        className,
      )}
    >
      <MessageCircle aria-hidden className="size-[18px]" strokeWidth={1.75} />
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
