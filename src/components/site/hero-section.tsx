import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* All hero content lives in this file. An optimised Main-hero-Tarc.webp (355 KB) also
   exists: change the extension below to use it. */
const HERO_BG = "/Main-hero-Tarc.png";
const HERO_ALT = "TARC Maceo towers and entrance in Sector 91, Gurugram";

const PHONE = "+917838544277";
const WHATSAPP_NUMBER = "917838544277";
const LEAD_ENDPOINT = ""; // Formspree / Web3Forms / Apps Script URL. Empty = the form opens WhatsApp instead.

const TITLE = "Maceo";
const EYEBROW = "Sector 91, Gurugram · by Anant Raj (TARC)";
const SUBTITLE = "Ready-to-move 2, 3 and 4 BHK homes.";
const DESCRIPTION = "A gated community on 15.58 acres with 80% open space, close to NH-8, KMP and Dwarka Expressway.";
const H1_TEXT = "TARC Maceo: ready-to-move 2, 3 and 4 BHK apartments in Sector 91, Gurugram";
const STATS = [
  { value: "15.58", label: "acres of land" },
  { value: "788", label: "residences" },
  { value: "80%", label: "open space" },
  { value: "Ready", label: "to move in" },
];
const INTERESTS = ["2 BHK", "3 BHK", "3 BHK + Study + Servant", "4 BHK + Servant", "Penthouse", "Not sure yet"];

const wa = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

type Status = "idle" | "sending" | "sent" | "whatsapp";

/* Custom dropdown. Keyboard: arrows, Home/End, Enter or Space, Escape. */
function InterestSelect({ name, options, className }: { name: string; options: string[]; className: string }) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(options[0]);
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const choose = (index: number) => {
    setValue(options[index]);
    setHighlight(index);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (event.key === "Escape") return setOpen(false);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (!open) {
        setHighlight(options.indexOf(value));
        return setOpen(true);
      }
      setHighlight((current) =>
        event.key === "ArrowDown" ? Math.min(current + 1, last) : event.key === "ArrowUp" ? Math.max(current - 1, 0) : event.key === "Home" ? 0 : last,
      );
    }
    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      choose(highlight);
    }
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        role="combobox"
        aria-label="Interested in"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setHighlight(options.indexOf(value));
          setOpen((current) => !current);
        }}
        className={cn(className, "flex items-center justify-between gap-3 text-left")}
      >
        <span className="truncate">{value}</span>
        <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open ? (
        <ul
          id={id}
          role="listbox"
          aria-label="Interested in"
          /* opens upward so the hero card never cuts it off */
          className="absolute inset-x-0 bottom-full z-30 mb-2 max-h-64 overflow-auto rounded-2xl border border-border bg-background p-1.5 text-foreground shadow-[0_28px_60px_-20px_rgba(0,0,0,0.5)] animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
        >
          {options.map((option, index) => {
            const selected = option === value;
            return (
              <li
                key={option}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setHighlight(index)}
                onClick={() => choose(index)}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm",
                  index === highlight && "bg-secondary",
                  selected && "font-semibold",
                )}
              >
                {option}
                {selected ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function LeadForm({ nameRef }: { nameRef: React.RefObject<HTMLInputElement | null> }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const openedAt = useRef(Date.now());
  /* text-base on phones stops iOS from zooming into the input */
  const field =
    "w-full min-h-12 rounded-xl border border-border bg-secondary px-4 py-2.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("company")) return; // honeypot
    const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (Date.now() - openedAt.current < 2500) {
      setError("One moment, then try again.");
      return;
    }
    setError("");
    setStatus("sending");
    const lead = { name: data.get("name"), phone, interest: data.get("interest"), source: "hero-form", page: window.location.href };
    const message = `Hello, I'm ${lead.name} (${phone}). I'm interested in the ${lead.interest} at TARC Maceo, Sector 91. Please call me back.`;
    try {
      if (!LEAD_ENDPOINT) throw new Error("no endpoint");
      const response = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(lead),
      });
      if (!response.ok) throw new Error("bad response");
      setStatus("sent");
      form.reset();
      setResetKey((key) => key + 1);
    } catch {
      window.open(wa(message), "_blank");
      setStatus("whatsapp");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-2.5">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
        <input ref={nameRef} name="name" required placeholder="Your name" autoComplete="name" className={field} />
        <input name="phone" required type="tel" inputMode="tel" placeholder="Mobile number" autoComplete="tel" className={field} />
      </div>
      <InterestSelect key={resetKey} name="interest" options={INTERESTS} className={field} />
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p aria-live="polite" className={cn("min-h-4 text-xs leading-snug", error ? "text-destructive" : "text-muted-foreground")}>
        {error ||
          (status === "sent" && "Thank you. We will call you back soon.") ||
          (status === "whatsapp" && "WhatsApp opened with your details. Send the message and we will reply.") ||
          "By submitting you agree to be contacted by phone or WhatsApp."}
      </p>
      <button
        type="submit"
        disabled={status === "sending"}
        className="group inline-flex min-h-12 items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-5 text-sm font-semibold text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Request a call back"}
        <span className="grid size-9 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </button>
    </form>
  );
}

export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  const focusForm = () => {
    document.getElementById("hero-form")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), reducedMotion ? 0 : 500);
  };

  useIsoLayoutEffect(() => {
    const hero = heroRef.current;
    if (reducedMotion || !hero) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(hero);

    mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" }, (ctx) => {
      const wide = Boolean(ctx.conditions?.wide);
      const range = { trigger: hero, start: "top top", end: "bottom top" };

      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-hero-img]", { scale: 1.2, transformOrigin: "50% 0%", duration: 2.2, ease: "power3.out" }, 0)
        .from("[data-hero-eyebrow]", { autoAlpha: 0, y: 14, duration: 0.8 }, 0.4)
        .from("[data-title-letter]", { yPercent: 115, duration: 1.2, stagger: 0.08 }, 0.5)
        .from("[data-hero-sub]", { autoAlpha: 0, y: 18, filter: "blur(8px)", duration: 0.9, stagger: 0.12, clearProps: "filter" }, 0.9)
        .from("[data-hero-cta]", { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.09, clearProps: "all" }, 1.1)
        .from("[data-form-card]", { autoAlpha: 0, x: wide ? 60 : 0, y: wide ? 0 : 40, duration: 1.1 }, 0.9)
        .from("[data-stat]", { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.1 }, 1.2)
        .from("[data-stat-line]", { scaleX: 0, duration: 1.1, stagger: 0.1, ease: "power3.inOut" }, 1.2);

      /* Scroll: photo drifts; parallax on desktop only */
      gsap.to("[data-hero-img]", { yPercent: wide ? -6 : -4, ease: "none", scrollTrigger: { ...range, scrub: true } });
      if (wide) {
        gsap.to("[data-hero-left]", { y: -60, autoAlpha: 0.15, ease: "none", scrollTrigger: { ...range, end: "bottom 45%", scrub: 0.6 } });
        gsap.to("[data-form-scroll]", { y: -50, ease: "none", scrollTrigger: { ...range, scrub: 0.8 } });
        gsap.to("[data-hero-card]", {
          scale: 0.96,
          borderRadius: 40,
          transformOrigin: "50% 100%",
          ease: "none",
          scrollTrigger: { trigger: hero, start: "bottom 85%", end: "bottom top", scrub: true },
        });
      }
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [reducedMotion]);

  const iconButton =
    "grid size-12 shrink-0 place-items-center rounded-full border border-background/50 backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="TARC Maceo, Sector 91, Gurugram"
      className="relative scroll-mt-24 p-2 font-['Open_Sans',sans-serif] sm:p-3"
    >
      <div
        data-hero-card
        className="relative isolate flex min-h-[max(40rem,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-[1.5rem] bg-foreground text-background md:rounded-[2rem]"
      >
        {/* Photo: top part on phones and tablets, full card on desktop */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[62svh] overflow-hidden sm:h-[68svh] lg:h-full">
          <img
            data-hero-img
            src={HERO_BG}
            alt={HERO_ALT}
            width={1942}
            height={809}
            fetchPriority="high"
            decoding="async"
            onLoad={refreshTriggers}
            onError={hideBroken}
            draggable={false}
            className="absolute inset-x-0 top-0 h-[112%] w-full object-cover object-[62%_top] sm:object-[58%_top] lg:object-[50%_top]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/45 via-foreground/5 to-foreground lg:bg-gradient-to-t lg:from-foreground/85 lg:via-foreground/10 lg:to-foreground/25" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-foreground/55 via-transparent to-transparent lg:block" />
        </div>

        <div className="relative z-10 mt-auto grid gap-10 px-4 pb-5 pt-[32svh] sm:px-8 sm:pb-8 sm:pt-[38svh] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-14 lg:pb-10 lg:pt-32">
          <div data-hero-left className="lg:pb-2">
            <p data-hero-eyebrow className="mb-3 flex items-start gap-2 text-sm text-background/90 sm:text-base">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {EYEBROW}
            </p>
            <h1 className="text-[clamp(4.5rem,23vw,8rem)] font-normal leading-[0.9] tracking-[-0.06em] lg:text-[clamp(7rem,11vw,10.5rem)]">
              <span className="sr-only">{H1_TEXT}</span>
              <span aria-hidden="true" className="flex">
                {TITLE.split("").map((letter, index) => (
                  <span key={`${letter}-${index}`} className="-mr-[0.07em] inline-block overflow-hidden pb-[0.1em] pr-[0.07em]">
                    <span data-title-letter className="inline-block">
                      {letter}
                    </span>
                  </span>
                ))}
              </span>
            </h1>
            <p data-hero-sub className="mt-2 max-w-xl text-balance text-2xl font-normal leading-snug tracking-[-0.03em] sm:text-3xl">
              {SUBTITLE}
            </p>
            <p data-hero-sub className="mt-3 max-w-lg text-sm leading-relaxed text-background/80 sm:text-base">
              {DESCRIPTION}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <button
                data-hero-cta
                type="button"
                onClick={focusForm}
                className="group inline-flex min-h-12 flex-1 items-center justify-between gap-3 rounded-full bg-background p-1.5 pl-5 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none"
              >
                Book a site visit
                <span className="grid size-9 place-items-center rounded-full bg-foreground text-background transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </span>
              </button>
              <a data-hero-cta href={`tel:${PHONE}`} aria-label="Call TARC Maceo" className={iconButton}>
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a
                data-hero-cta
                href={wa("Hello, I'd like to know more about TARC Maceo, Sector 91, Gurugram.")}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp TARC Maceo"
                className={iconButton}
              >
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          {/* Phones: stats first, then form. Desktop: form first */}
          <div className="flex w-full flex-col gap-8 lg:ml-auto lg:w-[21rem] xl:w-[22.5rem]">
            <div data-form-scroll className="relative z-20 order-2 lg:order-1">
              <div
                id="hero-form"
                data-form-card
                className="scroll-mt-28 rounded-[1.5rem] bg-background/95 p-4 text-foreground shadow-[0_45px_100px_-30px_rgba(0,0,0,0.75),0_14px_36px_-12px_rgba(0,0,0,0.4)] backdrop-blur-md sm:p-6"
              >
                <h2 className="text-2xl font-normal tracking-[-0.035em]">Book a site visit</h2>
                <p className="mb-3 mt-1 text-sm text-muted-foreground">We will call you back.</p>
                <LeadForm nameRef={nameRef} />
              </div>
            </div>

            <dl className="order-1 grid grid-cols-4 gap-3 lg:order-2">
              {STATS.map((stat) => (
                <div key={stat.label} data-stat className="relative pt-3">
                  <span data-stat-line aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left bg-background" />
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-xl font-normal leading-none tracking-[-0.04em] sm:text-3xl lg:text-2xl">{stat.value}</dd>
                  <dd aria-hidden="true" className="mt-1.5 text-[0.6875rem] leading-tight text-background/65 sm:text-xs">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}