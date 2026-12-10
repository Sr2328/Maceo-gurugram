import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All hero content lives in this file.
   HERO_BG: save your photo in /public (the repo root of public files) with this exact name.
   An optimised copy, Main-hero-Tarc.webp (355 KB instead of 2.9 MB), is included:
   to use it, change the extension below to .webp.
------------------------------------------------------------------- */
const HERO_BG = "/Main-hero-Tarc.png";
const HERO_ALT = "TARC Maceo towers and entrance in Sector 91, Gurugram";

const PHONE = "+917838544277";
const WHATSAPP_NUMBER = "917838544277";
const LEAD_ENDPOINT = ""; // Formspree / Web3Forms / Apps Script URL. Empty = the form opens WhatsApp instead.

const TITLE = "Maceo";
const EYEBROW = "Sector 91, Gurugram · by Anant Raj (TARC)";
const SUBTITLE = "Ready-to-move 2, 3 and 4 BHK apartments in Sector 91, Gurugram";
const DESCRIPTION =
  "A completed, gated community by Anant Raj (TARC) on 15.58 acres with 80% open space, a lily pond and covered parking, minutes from NH-8, the KMP Expressway and the Dwarka Expressway.";
const H1_TEXT = "TARC Maceo: ready-to-move 2, 3 and 4 BHK apartments in Sector 91, Gurugram";
const STATS = [
  { value: "15.58", label: "acres of land" },
  { value: "788", label: "residences" },
  { value: "80%", label: "open space" },
  { value: "Ready", label: "to move in" },
];
const INTERESTS = ["2 BHK", "3 BHK", "3 BHK + Study + Servant", "4 BHK + Servant", "Penthouse", "Not sure yet"];

/* ------------------------------------------------------------------ */

const wa = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

type Status = "idle" | "sending" | "sent" | "whatsapp";

/* A dropdown that matches the site (the browser's own option list cannot be styled).
   Keyboard: arrows, Home/End, Enter or Space to choose, Escape to close. */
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
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-auto rounded-2xl border border-border bg-background p-1.5 text-foreground shadow-[0_28px_60px_-20px_rgba(0,0,0,0.5)] animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200"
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
                  "flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-sm transition-colors",
                  index === highlight ? "bg-secondary" : "",
                  selected ? "font-semibold text-primary" : "",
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
  const field =
    "w-full rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm xl:py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-ring/40";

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
        className="group inline-flex min-h-12 items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-5 text-sm font-semibold text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Request a call back"}
        <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-colors group-hover:bg-background group-hover:text-primary">
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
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

    mm.add({ wide: "(min-width: 1024px)" }, (ctx) => {
      const { wide } = ctx.conditions as { wide: boolean };
      const range = { trigger: hero, start: "top top", end: "bottom top" } as const;

      /* ---------- Intro ---------- */
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-hero-img]", { scale: 1.2, transformOrigin: "50% 0%", duration: 2.2, ease: "power3.out" }, 0)
        .from("[data-hero-eyebrow]", { autoAlpha: 0, y: 14, duration: 0.8 }, 0.5)
        .from("[data-title-letter]", { yPercent: 115, duration: 1.3, stagger: 0.08 }, 0.6)
        .from("[data-hero-sub]", { autoAlpha: 0, y: 16, duration: 0.9 }, 1.1)
        .from("[data-hero-cta]", { autoAlpha: 0, y: 20, scale: 0.95, duration: 0.8, stagger: 0.09, clearProps: "all" }, 1.25)
        .from("[data-form-card]", { autoAlpha: 0, x: wide ? 60 : 0, y: wide ? 0 : 40, duration: 1.1 }, 1.0)
        .from("[data-stat]", { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.1 }, 1.3)
        .fromTo("[data-stat-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.inOut" }, 1.5);

      /* ---------- Scroll ---------- */
      // the photo drifts slower than the page
      gsap.to("[data-hero-img]", { yPercent: wide ? -6 : -4, ease: "none", scrollTrigger: { ...range, scrub: true } });
      // the thin line under the stats fills as you scroll (like a progress bar)
      gsap.fromTo(
        "[data-stat-fill]",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { ...range, end: "bottom 35%", scrub: 0.5 } },
      );
      // title and form lift away at different speeds
      gsap.to("[data-hero-left]", { y: wide ? -60 : -24, autoAlpha: 0.15, ease: "none", scrollTrigger: { ...range, end: "bottom 45%", scrub: 0.6 } });
      gsap.to("[data-form-scroll]", { y: wide ? -50 : -16, ease: "none", scrollTrigger: { ...range, scrub: 0.8 } });
      // the card eases smaller as the next section arrives
      gsap.to("[data-hero-card]", {
        scale: 0.96,
        borderRadius: 40,
        transformOrigin: "50% 100%",
        ease: "none",
        scrollTrigger: { trigger: hero, start: "bottom 85%", end: "bottom top", scrub: true },
      });
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section id="top" ref={heroRef} aria-label="TARC Maceo, Sector 91, Gurugram" className="relative scroll-mt-24 px-3 pb-3 pt-3">
      <div
        data-hero-card
        className="relative isolate flex min-h-[max(40rem,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-foreground text-background md:rounded-[2rem]"
      >
        {/* ---------- Photo: top part on phones (fades into black), full card on desktop ---------- */}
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
          {/* readability: fades to black at the bottom on phones, darkens the left and bottom on desktop */}
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/45 via-foreground/5 to-foreground lg:bg-gradient-to-t lg:from-foreground/85 lg:via-foreground/10 lg:to-foreground/25" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-foreground/55 via-transparent to-transparent lg:block" />
        </div>

        {/* ---------- Content ---------- */}
        <div className="relative z-10 mt-auto grid gap-8 px-5 pb-6 pt-[34svh] sm:px-8 sm:pt-[38svh] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10 lg:px-14 lg:pb-10 lg:pt-32">
          {/* left: title, subtitle, CTAs */}
          <div data-hero-left className="lg:pb-2">
            <p data-hero-eyebrow className="mb-3 flex items-center gap-2 text-sm font-medium text-background/90 sm:text-base">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
              {EYEBROW}
            </p>
            <h1 className="text-[clamp(4rem,12.5vw,10.5rem)] font-light leading-[0.85] tracking-[-0.05em]">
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
            <p data-hero-sub className="mt-4 max-w-xl text-balance text-xl font-semibold leading-snug tracking-[-0.01em] sm:text-2xl">{SUBTITLE}</p>
            <p data-hero-sub className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-background/80 sm:text-base">{DESCRIPTION}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                data-hero-cta
                type="button"
                onClick={focusForm}
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-primary p-1.5 pr-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid size-9 place-items-center rounded-full bg-background text-primary">
                  <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                </span>
                Book a site visit
              </button>
              <a
                data-hero-cta
                href={`tel:${PHONE}`}
                aria-label="Call TARC Maceo"
                className="grid size-12 place-items-center rounded-full border border-background/50 backdrop-blur-sm transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a
                data-hero-cta
                href={wa("Hello, I'd like to know more about TARC Maceo, Sector 91, Gurugram.")}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp TARC Maceo"
                className="grid size-12 place-items-center rounded-full border border-background/50 backdrop-blur-sm transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          {/* right: form (top) and stats (bottom). On phones the stats come first, then the form */}
          <div className="flex flex-col gap-8 lg:ml-auto lg:w-[21rem] lg:gap-8 xl:w-[22.5rem]">
            <div data-form-scroll className="relative z-20 order-2 lg:order-1">
              <div
                id="hero-form"
                data-form-card
                className="scroll-mt-28 rounded-[1.5rem] bg-background/95 p-5 text-foreground shadow-[0_45px_100px_-30px_rgba(0,0,0,0.75),0_14px_36px_-12px_rgba(0,0,0,0.4)] ring-1 ring-white/30 backdrop-blur-md sm:p-6 xl:rounded-[1.75rem] xl:p-6"
              >
                <h2 className="text-xl font-semibold tracking-[-0.02em]">Book a site visit</h2>
                <p className="mb-3 mt-1 text-sm text-muted-foreground">Leave your number and we will call you back.</p>
                <LeadForm nameRef={nameRef} />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                {STATS.map((stat) => (
                  <div key={stat.label} data-stat>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="text-3xl font-light leading-none tracking-[-0.03em] sm:text-2xl xl:text-[1.65rem]">{stat.value}</dd>
                    <p aria-hidden="true" className="mt-1.5 text-xs leading-tight text-background/65">{stat.label}</p>
                  </div>
                ))}
              </dl>
              <div aria-hidden="true" data-stat-line className="relative mt-5 h-px w-full origin-left bg-background/30">
                <span data-stat-fill className="absolute inset-0 origin-left bg-background" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}