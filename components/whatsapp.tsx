import type { ReactNode } from "react";
import { MessageCircle, Send } from "lucide-react";
import { QUOTE_CTA, whatsappLink } from "@/lib/business";
import { cn } from "@/lib/utils";

const STYLES = {
  solid: "bg-teal text-night hover:bg-teal-light",
  outline: "border border-teal/70 text-teal hover:bg-teal hover:text-night",
} as const;

/**
 * The quote button. The brief sends every quote straight to WhatsApp, with a prefilled message.
 * Opens in a new tab (WhatsApp Web, or the app on a phone).
 * Hover sends a small paper plane out of the icon; a press gives slightly. Both are off under reduced motion.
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
        "group/wa inline-flex min-h-12 w-fit items-center gap-2.5 rounded-[2px] px-6 py-2.5 text-[16px] leading-snug font-medium transition-[color,background-color,border-color,scale] duration-200 active:scale-[0.97] motion-reduce:active:scale-100",
        STYLES[variant],
        className,
      )}
    >
      <span aria-hidden className="relative inline-flex">
        <MessageCircle className="size-[18px]" strokeWidth={1.75} />
        <Send
          className="absolute inset-0 m-auto size-3 opacity-0 group-hover/wa:animate-[plane-out_0.7s_cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
          strokeWidth={2}
        />
      </span>
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
