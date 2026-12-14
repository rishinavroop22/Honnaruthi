"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { PlaneSend } from "@/components/quote/plane-send";
import { ArrowLeft, ArrowRight, Check, Copy, Phone } from "lucide-react";
import { CATEGORIES, PHONES, whatsappLink } from "@/lib/business";
import { WhatsAppQuote } from "@/components/whatsapp";
import { cn } from "@/lib/utils";

type Data = {
  city: string;
  pincode: string;
  country: string;
  destCity: string;
  categories: string[];
  weight: string;
  boxes: string;
  notes: string;
  name: string;
  phone: string;
  email: string;
  whatsapp: boolean;
};
type Field = Exclude<keyof Data, "whatsapp">;

const EMPTY: Data = {
  city: "",
  pincode: "",
  country: "",
  destCity: "",
  categories: [],
  weight: "",
  boxes: "",
  notes: "",
  name: "",
  phone: "",
  email: "",
  whatsapp: true,
};

const KEY = "honnaruti-quote-v1";
const STEPS: { title: string; fields: Field[] }[] = [
  { title: "Pickup", fields: ["city", "pincode"] },
  { title: "Destination", fields: ["country", "destCity"] },
  { title: "What’s going", fields: ["categories", "weight", "boxes", "notes"] },
  { title: "Your details", fields: ["name", "phone", "email"] },
  { title: "Review", fields: [] },
];

function check(f: Field, d: Data): string | undefined {
  const v = typeof d[f] === "string" ? (d[f] as string).trim() : "";
  switch (f) {
    case "city":
      return v ? undefined : "Enter the town or city we collect from.";
    case "pincode":
      return !v || /^\d{6}$/.test(v) ? undefined : "A pincode has 6 digits.";
    case "country":
      return v ? undefined : "Enter the country it’s going to.";
    case "categories":
      return d.categories.length
        ? undefined
        : "Pick at least one, or “Something else”.";
    case "weight": {
      const n = Number(v);
      if (!v) return "Give a rough weight in kg; a guess is fine.";
      return n > 0 && n <= 2000 ? undefined : "Enter a weight in kg, like 12.";
    }
    case "boxes":
      return !v || (/^\d+$/.test(v) && Number(v) > 0)
        ? undefined
        : "Enter a whole number, like 2.";
    case "name":
      return v ? undefined : "Enter your name.";
    case "phone":
      return /^\+?[\d\s-]{10,16}$/.test(v) && v.replace(/\D/g, "").length >= 10
        ? undefined
        : "Enter a phone number with at least 10 digits.";
    case "email":
      return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        ? undefined
        : "Check the email address.";
    default:
      return undefined;
  }
}

function summary(d: Data) {
  return [
    `Hello Honnaruti, I'd like a free quote.`,
    `Pickup: ${d.city}${d.pincode ? ` ${d.pincode}` : ""}`,
    `To: ${d.destCity ? `${d.destCity}, ` : ""}${d.country}`,
    `Sending: ${d.categories.join(", ")}`,
    `Weight: about ${d.weight} kg${d.boxes ? `, ${d.boxes} box${d.boxes === "1" ? "" : "es"}` : ""}`,
    d.notes && `Notes: ${d.notes}`,
    `Name: ${d.name}`,
    `Phone: ${d.phone}${d.whatsapp ? " (WhatsApp OK)" : ""}`,
    d.email && `Email: ${d.email}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const noop = () => () => {};

/** The quote request (PAGE_ARCHITECTURE.md §10). Progress is kept on this device only. */
export function QuoteForm() {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const category = useSearchParams().get("category");
  if (!hydrated) {
    return (
      <div
        aria-hidden
        className="h-[520px] rounded-[3px] border border-ivory/10 bg-night-2"
      />
    );
  }
  return <Form initial={load(category)} />;
}

function load(cat: string | null): Data {
  let d = EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) d = { ...EMPTY, ...(JSON.parse(raw) as Partial<Data>) };
  } catch {}
  // A "Get a quote" link from What We Ship pre-ticks its category.
  if (cat && CATEGORIES.some((c) => c.name === cat) && !d.categories.includes(cat)) {
    d = { ...d, categories: [...d.categories, cat] };
  }
  return d;
}

const ease = [0.22, 1, 0.36, 1] as const;

function Form({ initial }: { initial: Data }) {
  const [d, setD] = useState<Data>(initial);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [sent, setSent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch {}
  }, [d]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step, sent]);

  const set = <K extends keyof Data>(k: K, v: Data[K]) =>
    setD((p) => ({ ...p, [k]: v }));
  const err = (f: Field) => (touched[f] ? check(f, d) : undefined);
  const blur = (f: Field) => setTouched((t) => ({ ...t, [f]: true }));

  const go = (to: number) => {
    if (to > step) {
      const fields = STEPS[step].fields;
      setTouched((t) => ({
        ...t,
        ...Object.fromEntries(fields.map((f) => [f, true])),
      }));
      const bad = fields.find((f) => check(f, d));
      if (bad) {
        document.getElementById(`q-${bad}`)?.focus();
        return;
      }
    }
    setDir(to > step ? 1 : -1);
    setStep(to);
  };

  const reset = () => {
    localStorage.removeItem(KEY);
    setD(EMPTY);
    setTouched({});
    setStep(0);
    setSent(false);
  };

  if (sent) return <Sent d={d} onReset={reset} headingRef={heading} />;

  return (
    <MotionConfig reducedMotion="user">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) go(step + 1);
          else {
            // Quotes go to WhatsApp (owner's brief): open the chat with the request filled in.
            window.open(whatsappLink(summary(d)), "_blank", "noopener,noreferrer");
            setSent(true);
          }
        }}
        className="rounded-[3px] border border-ivory/10 bg-night-2 p-6 md:p-9"
      >
        {/* Progress */}
        <ol aria-label="Steps" className="flex gap-1.5">
          {STEPS.slice(0, -1).map((s, i) => (
            <li key={s.title} className="flex-1">
              <span className="sr-only">
                {s.title}
                {i < step ? ", done" : i === step ? ", current step" : ""}
              </span>
              <span
                aria-hidden
                className="block h-[2px] overflow-hidden bg-ivory/15"
              >
                <span
                  className={cn(
                    "block h-full origin-left bg-teal transition-transform duration-500 motion-reduce:transition-none",
                    i <= step ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 font-mono text-[12px] text-stone">
          {step < STEPS.length - 1 ? `Step ${step + 1} of ${STEPS.length - 1}` : "Check and send"}
        </p>

        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.fieldset
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -24 }}
            transition={{ duration: 0.35, ease }}
            className="mt-2 min-w-0"
          >
            <legend className="contents">
              <h2
                ref={heading}
                tabIndex={-1}
                className="font-display text-[2rem] leading-tight font-medium outline-none"
              >
                {STEPS[step].title}
              </h2>
            </legend>

            <div className="mt-7 flex flex-col gap-6">
              {step === 0 && (
                <>
                  <Input
                    id="city"
                    label="Town or city"
                    autoComplete="address-level2"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                    list="q-cities"
                  />
                  <datalist id="q-cities">
                    {["Mysore", "Bangalore", "Coorg", "Mandya"].map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <Input
                    id="pincode"
                    label="Pincode"
                    optional
                    inputMode="numeric"
                    autoComplete="postal-code"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <Input
                    id="country"
                    label="Country"
                    autoComplete="country-name"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                  <Input
                    id="destCity"
                    label="City"
                    optional
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <Categories d={d} set={set} err={err("categories")} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      id="weight"
                      label="Rough weight (kg)"
                      inputMode="decimal"
                      d={d}
                      set={set}
                      err={err}
                      blur={blur}
                    />
                    <Input
                      id="boxes"
                      label="Boxes"
                      optional
                      inputMode="numeric"
                      d={d}
                      set={set}
                      err={err}
                      blur={blur}
                    />
                  </div>
                  <Input
                    id="notes"
                    label="Anything else?"
                    optional
                    textarea
                    hint="Box sizes, fragile items, a date that suits you."
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                </>
              )}

              {step === 3 && (
                <>
                  <Input
                    id="name"
                    label="Your name"
                    autoComplete="name"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                  <Input
                    id="phone"
                    label="Phone"
                    type="tel"
                    autoComplete="tel"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                  <label className="flex cursor-pointer items-center gap-3 text-[15px] text-ivory/85">
                    <input
                      type="checkbox"
                      checked={d.whatsapp}
                      onChange={(e) => set("whatsapp", e.target.checked)}
                      className="size-5 accent-teal"
                    />
                    You can reply on WhatsApp on this number
                  </label>
                  <Input
                    id="email"
                    label="Email"
                    optional
                    type="email"
                    autoComplete="email"
                    d={d}
                    set={set}
                    err={err}
                    blur={blur}
                  />
                </>
              )}

              {step === 4 && (
                <dl className="divide-y divide-ivory/10 border-y border-ivory/10 text-[15px]">
                  {[
                    [
                      "Pickup",
                      `${d.city}${d.pincode ? ` · ${d.pincode}` : ""}`,
                      0,
                    ],
                    [
                      "Going to",
                      `${d.destCity ? `${d.destCity}, ` : ""}${d.country}`,
                      1,
                    ],
                    [
                      "Sending",
                      `${d.categories.join(", ")} · about ${d.weight} kg${d.boxes ? ` · ${d.boxes} box${d.boxes === "1" ? "" : "es"}` : ""}`,
                      2,
                    ],
                    [
                      "You",
                      `${d.name} · ${d.phone}${d.email ? ` · ${d.email}` : ""}`,
                      3,
                    ],
                  ].map(([k, v, s]) => (
                    <div
                      key={k}
                      className="grid grid-cols-[6.5rem_1fr_auto] items-baseline gap-3 py-4"
                    >
                      <dt className="font-mono text-[12px] text-stone">{k}</dt>
                      <dd className="text-ivory">{v}</dd>
                      <dd>
                        <button
                          type="button"
                          onClick={() => go(s as number)}
                          className="text-[14px] text-teal underline-offset-4 hover:underline"
                        >
                          Edit<span className="sr-only"> {k}</span>
                        </button>
                      </dd>
                    </div>
                  ))}
                  {d.notes && (
                    <div className="grid grid-cols-[6.5rem_1fr] gap-3 py-4">
                      <dt className="font-mono text-[12px] text-stone">
                        Notes
                      </dt>
                      <dd className="whitespace-pre-line text-ivory/85">
                        {d.notes}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </motion.fieldset>
        </AnimatePresence>

        <div className="mt-9 flex items-center justify-between gap-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="inline-flex h-12 items-center gap-2 text-[15px] text-ivory/70 transition-colors hover:text-ivory"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="group inline-flex h-12 items-center gap-2 rounded-[2px] bg-teal px-7 font-medium text-night transition-colors hover:bg-teal-light"
          >
            {step < STEPS.length - 1 ? "Continue" : "Send on WhatsApp"}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={1.75}
            />
          </button>
        </div>
        <p className="mt-6 text-[13px] text-stone">
          Saved on this device as you go.{" "}
          <button
            type="button"
            onClick={reset}
            className="underline underline-offset-4 hover:text-ivory"
          >
            Clear the form
          </button>
        </p>
      </form>
    </MotionConfig>
  );
}

type SetFn = <K extends keyof Data>(k: K, v: Data[K]) => void;

function Input({
  id,
  label,
  optional,
  hint,
  textarea,
  d,
  set,
  err,
  blur,
  ...rest
}: {
  id: Exclude<Field, "categories">;
  label: string;
  optional?: boolean;
  hint?: string;
  textarea?: boolean;
  d: Data;
  set: SetFn;
  err: (f: Field) => string | undefined;
  blur: (f: Field) => void;
  type?: string;
  inputMode?: "numeric" | "decimal" | "tel" | "email";
  autoComplete?: string;
  list?: string;
}) {
  const e = err(id);
  const desc = [hint && `q-${id}-hint`, `q-${id}-err`]
    .filter(Boolean)
    .join(" ");
  const cls = cn(
    "w-full rounded-[2px] border bg-night px-4 text-[16px] text-ivory transition-colors outline-none placeholder:text-stone/60 focus:border-teal",
    e ? "border-danger" : "border-ivory/20 hover:border-ivory/40",
  );
  return (
    <div>
      <label
        htmlFor={`q-${id}`}
        className="flex items-baseline justify-between text-[15px] font-medium text-ivory"
      >
        {label}
        {optional && (
          <span className="font-mono text-[12px] font-normal text-stone">
            Optional
          </span>
        )}
      </label>
      {hint && (
        <p id={`q-${id}-hint`} className="mt-1 text-[13px] text-stone">
          {hint}
        </p>
      )}
      {textarea ? (
        <textarea
          id={`q-${id}`}
          rows={3}
          value={d[id]}
          onChange={(ev) => set(id, ev.target.value)}
          onBlur={() => blur(id)}
          aria-invalid={!!e}
          aria-describedby={desc}
          className={cn(cls, "mt-2 py-3 leading-relaxed")}
        />
      ) : (
        <input
          id={`q-${id}`}
          value={d[id]}
          onChange={(ev) => set(id, ev.target.value)}
          onBlur={() => blur(id)}
          aria-invalid={!!e}
          aria-describedby={desc}
          aria-required={!optional}
          className={cn(cls, "mt-2 h-12")}
          {...rest}
        />
      )}
      <FieldError id={`q-${id}-err`}>{e}</FieldError>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <p
      id={id}
      aria-live="polite"
      className="mt-1.5 min-h-[1.25rem] text-[13px] text-danger"
    >
      {children}
    </p>
  );
}

function Categories({ d, set, err }: { d: Data; set: SetFn; err?: string }) {
  const gid = useId();
  const options = [...CATEGORIES.map((c) => c.name), "Something else"];
  const toggle = (name: string) =>
    set(
      "categories",
      d.categories.includes(name)
        ? d.categories.filter((c) => c !== name)
        : [...d.categories, name],
    );
  return (
    <div role="group" aria-labelledby={gid} aria-describedby="q-categories-err">
      <p id={gid} className="text-[15px] font-medium text-ivory">
        What are you sending?
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((name, i) => {
          const on = d.categories.includes(name);
          return (
            <button
              key={name}
              id={i === 0 ? "q-categories" : undefined}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(name)}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] transition-colors",
                on
                  ? "border-teal bg-teal text-night"
                  : "border-ivory/20 text-ivory/85 hover:border-teal/60",
              )}
            >
              {on && <Check aria-hidden className="size-3.5" strokeWidth={2} />}
              {name}
            </button>
          );
        })}
      </div>
      <FieldError id="q-categories-err">{err}</FieldError>
    </div>
  );
}

function Sent({
  d,
  onReset,
  headingRef,
}: {
  d: Data;
  onReset: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    headingRef.current?.focus();
  }, [headingRef]);
  return (
    <div className="rounded-[3px] border border-teal/30 bg-night-2 p-6 md:p-9">
      <PlaneSend />
      <p className="mt-2 font-mono text-[12px] text-teal">Opened in WhatsApp</p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 font-display text-[2rem] leading-tight font-medium outline-none"
      >
        Press send in WhatsApp, {d.name.trim().split(" ")[0]}.
      </h2>
      <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-stone">
        Your request is waiting in a WhatsApp chat with Honnaruti. It reaches us once you press send there. If WhatsApp
        didn’t open, use the button below, copy your details, or call us.
      </p>
      <pre className="mt-6 overflow-x-auto rounded-[2px] bg-night p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-ivory/85">
        {summary(d)}
      </pre>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
        <WhatsAppQuote message={summary(d)}>Open WhatsApp</WhatsAppQuote>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard
              ?.writeText(summary(d))
              .then(() => setCopied(true));
          }}
          className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-ivory/25 px-6 font-medium text-ivory transition-colors hover:border-teal hover:text-teal-light"
        >
          {copied ? (
            <Check className="size-4" strokeWidth={2} />
          ) : (
            <Copy className="size-4" strokeWidth={1.75} />
          )}
          {copied ? "Copied" : "Copy my details"}
        </button>
        {PHONES.map((p) => (
          <a
            key={p.href}
            href={p.href}
            className="inline-flex items-center gap-2 font-mono text-[15px] text-ivory hover:text-teal"
          >
            <Phone aria-hidden className="size-4 text-teal" strokeWidth={1.5} />
            {p.display}
          </a>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Details copied" : ""}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 text-[14px] text-stone underline underline-offset-4 hover:text-ivory"
      >
        Start a new request
      </button>
    </div>
  );
}
