import { MapPin } from "lucide-react";

/**
 * A quiet "in transit" line for the Track page: dots run from Mysore to a pin abroad, on a loop.
 * The dots move as one strip (transform only); still under reduced motion.
 */
export function TransitLine() {
  return (
    <div aria-hidden className="mt-8 flex items-center gap-4 font-mono text-[12px] text-stone">
      <span className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-teal" />
        Mysore
      </span>
      <span className="relative h-2 flex-1 overflow-hidden">
        <span
          className="absolute inset-y-0 -left-4 right-0 animate-[dots-run_0.9s_linear_infinite] motion-reduce:animate-none"
          style={{
            backgroundImage: "radial-gradient(circle, var(--color-teal) 1.5px, transparent 2px)",
            backgroundSize: "16px 8px",
            backgroundPosition: "0 center",
            backgroundRepeat: "repeat-x",
          }}
        />
      </span>
      <span className="flex items-center gap-2">
        <span className="relative flex size-5 items-center justify-center text-teal">
          <span className="absolute size-3 rounded-full bg-teal/50 animate-[pin-ping_1.8s_cubic-bezier(0,0,0.2,1)_infinite] motion-reduce:hidden" />
          <MapPin className="relative size-4" strokeWidth={1.75} />
        </span>
        Your door abroad
      </span>
    </div>
  );
}
