import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All hero content lives in this file.
   HERO_CUTOUT: your background-removed building image (transparent PNG or WebP),
   saved in /public/images/maceo/. Wide towers work best.
------------------------------------------------------------------- */
const HERO_CUTOUT = "/images/maceo/maceo-building.png";
const HERO_ALT = "TARC Maceo residential towers in Sector 91, Gurugram";

const PHONE = "+917838544277";
const WHATSAPP_NUMBER = "917838544277";
const LEAD_ENDPOINT = ""; // Formspree / Web3Forms / Apps Script URL. Empty = the form opens WhatsApp instead.

const EYEBROW = "Sector 91, Gurugram";
const COPY = "Generous homes, open lawns and the quiet presence of water, all in a community ready to welcome you.";
const HEADLINE = ["Live in", "open air."];
const TRUST = ["OC received", "HRERA registered", "Freehold", "Ready to move"];
const INTERESTS = ["2 BHK", "3 BHK", "3 BHK + Study + Servant", "4 BHK + Servant", "Penthouse", "Not sure yet"];

/* ------------------------------------------------------------------ */

const wa = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

type Status = "idle" | "sending" | "sent" | "whatsapp" | "error";

function LeadForm({ nameRef }: { nameRef: React.RefObject<HTMLInputElement | null> }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const openedAt = useRef(Date.now());
  const field =
    "w-full rounded-xl border border-border bg-secondary px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-ring/40";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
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
      event.currentTarget.reset();
    } catch {
      window.open(wa(message), "_blank");
      setStatus("whatsapp");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3">
      <input ref={nameRef} name="name" required placeholder="Your name" autoComplete="name" className={field} />
      <input name="phone" required type="tel" inputMode="tel" placeholder="Mobile number" autoComplete="tel" className={field} />
      <select name="interest" aria-label="Interested in" defaultValue={INTERESTS[0]} className={field}>
        {INTERESTS.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p aria-live="polite" className={cn("min-h-4 text-xs", error || status === "error" ? "text-destructive" : "text-muted-foreground")}>
        {error ||
          (status === "sent" && "Thank you. We will call you back soon.") ||
          (status === "whatsapp" && "WhatsApp opened with your details. Send the message and we will reply.") ||
          "By submitting you agree to be contacted by phone or WhatsApp."}
      </p>
      <button
        type="submit"
        disabled={status === "sending"}
        className="group inline-flex min-h-12 items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-6 text-sm font-semibold text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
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
    const form = document.getElementById("hero-form");
    form?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), reducedMotion ? 0 : 500);
  };

  useIsoLayoutEffect(() => {
    const hero = heroRef.current;
    if (reducedMotion || !hero) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(hero);

    mm.add({ desktop: "(min-width: 1024px)" }, (ctx) => {
      const { desktop } = ctx.conditions as { desktop: boolean };
      const range = { trigger: hero, start: "top top", end: "bottom top" } as const;

      /* ---------- Intro ---------- */
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-hero-band]", { scaleY: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "power3.inOut" }, 0)
        .from("[data-wordmark-letter]", { yPercent: 115, duration: 1.3, stagger: 0.08 }, 0.15)
        .from("[data-by]", { autoAlpha: 0, x: -14, duration: 0.8 }, 0.9)
        .from("[data-hero-top] > *", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1 }, 0.5)
        .fromTo(
          "[data-building]",
          { clipPath: "inset(100% 0% 0% 0%)", y: 90, scale: 0.96 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, scale: 1, duration: 1.7, ease: "power4.out" },
          0.35,
        )
        .from("[data-headline-word]", { yPercent: 115, duration: 1.05, stagger: 0.09 }, 1)
        .from("[data-left-fade]", { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.09 }, 1.15)
        .from("[data-form-card]", { autoAlpha: 0, x: desktop ? 60 : 0, y: desktop ? 0 : 40, duration: 1.1 }, 1.1)
        .from("[data-trust]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.07 }, 1.5);

      /* ---------- Scroll: wordmark letters drift apart, rises and softens ---------- */
      gsap.to("[data-wordmark-row]", {
        columnGap: desktop ? "0.12em" : "0.05em",
        ease: "none",
        scrollTrigger: { ...range, end: "bottom 35%", scrub: 0.6 },
      });
      gsap.to("[data-wordmark]", {
        yPercent: desktop ? -22 : -12,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { ...range, end: "bottom 45%", scrub: 0.6 },
      });

      /* ---------- Scroll: the towers push up and grow ---------- */
      gsap.to("[data-building-scroll]", {
        y: desktop ? -110 : -40,
        scale: desktop ? 1.1 : 1.05,
        transformOrigin: "50% 100%",
        ease: "none",
        scrollTrigger: { ...range, scrub: 0.7 },
      });

      /* ---------- Scroll: the red band slides up behind the towers ---------- */
      gsap.to("[data-hero-band]", {
        yPercent: desktop ? -14 : -6,
        ease: "none",
        scrollTrigger: { ...range, scrub: true },
      });

      /* ---------- Scroll: side content lifts at different speeds ---------- */
      gsap.to("[data-left-scroll]", { y: desktop ? -60 : -20, ease: "none", scrollTrigger: { ...range, scrub: 0.6 } });
      gsap.to("[data-form-scroll]", { y: desktop ? -90 : -30, ease: "none", scrollTrigger: { ...range, scrub: 0.8 } });
      gsap.to("[data-hero-top]", { y: desktop ? -40 : -16, autoAlpha: 0.2, ease: "none", scrollTrigger: { ...range, end: "bottom 50%", scrub: 0.6 } });
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section id="top" ref={heroRef} aria-label="TARC Maceo, Sector 91, Gurugram" className="relative scroll-mt-24 overflow-x-clip bg-background pt-28 sm:pt-32">
      {/* ---------- White top: wordmark left, copy right ---------- */}
      <div className="mx-auto grid max-w-[96rem] gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-start lg:px-14">
        <div data-wordmark className="flex items-start gap-3 sm:gap-5">
          <span
            data-wordmark-row
            aria-hidden="true"
            className="flex select-none gap-0 text-[clamp(5.5rem,17vw,16rem)] font-semibold leading-[0.9] tracking-[-0.06em] text-primary"
          >
            {"Maceo".split("").map((letter, index) => (
              <span key={`${letter}-${index}`} className="inline-block overflow-hidden pb-[0.06em]">
                <span data-wordmark-letter className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
          </span>
          <span data-by className="mt-[0.6em] text-sm font-semibold uppercase leading-tight tracking-wide sm:text-lg md:text-2xl">
            by<br />TARC
          </span>
        </div>

        <div data-hero-top className="max-w-sm lg:pt-6 lg:text-right">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold lg:justify-end">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
            {EYEBROW}
          </p>
          <p className="text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">{COPY}</p>
        </div>
      </div>
      <h1 className="sr-only">TARC Maceo, Sector 91, Gurugram. Live in open air.</h1>

      {/* ---------- Stage: towers stand on the red band, content sits on the band at the sides ---------- */}
      <div className="relative mt-2 lg:-mt-6">
        {/* desktop band behind the whole row */}
        <div
          data-hero-band
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 top-[30%] hidden bg-gradient-to-b from-primary via-primary to-[oklch(0.5_0.19_28)] lg:block"
        />

        <div className="relative z-10 mx-auto max-w-[96rem] lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.75fr)_minmax(0,0.9fr)] lg:items-end lg:gap-6 lg:px-14 lg:pb-12">
          {/* towers (centre on desktop, first on mobile) with their own band on phones */}
          <div className="relative px-5 sm:px-8 lg:order-2 lg:px-0">
            <div
              data-hero-band
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 top-[42%] bg-primary lg:hidden"
            />
            <div data-building-scroll className="relative mx-auto w-full max-w-[60rem] lg:-mb-2">
              <div data-building className="flex items-end justify-center">
                <img
                  src={HERO_CUTOUT}
                  alt={HERO_ALT}
                  fetchPriority="high"
                  decoding="async"
                  onLoad={refreshTriggers}
                  onError={hideBroken}
                  draggable={false}
                  className="max-h-[78svh] w-full object-contain object-bottom"
                />
              </div>
            </div>
          </div>

          {/* phones: one coral block under the towers. desktop: its children join the 3-column row */}
          <div className="bg-gradient-to-b from-primary to-[oklch(0.5_0.19_28)] px-5 pb-10 pt-2 text-primary-foreground sm:px-8 lg:contents">
            {/* left: headline + CTAs + trust */}
            <div data-left-scroll className="lg:order-1 lg:px-0 lg:pb-2">
              <p className="text-4xl font-semibold leading-[1] tracking-[-0.04em] sm:text-5xl xl:text-6xl" aria-hidden="true">
                {HEADLINE.map((line) => (
                  <span key={line} className="block overflow-hidden pb-[0.1em]">
                    <span data-headline-word className="inline-block">
                      {line}
                    </span>
                  </span>
                ))}
              </p>
              <div data-left-fade className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={focusForm}
                  className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-background p-1.5 pr-6 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                    <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                  </span>
                  Book a site visit
                </button>
                <a
                  href={`tel:${PHONE}`}
                  aria-label="Call TARC Maceo"
                  className="grid size-12 place-items-center rounded-full border border-primary-foreground/60 transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Phone aria-hidden="true" className="size-4" />
                </a>
                <a
                  href={wa("Hello, I'd like to know more about TARC Maceo, Sector 91, Gurugram.")}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp TARC Maceo"
                  className="grid size-12 place-items-center rounded-full border border-primary-foreground/60 transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MessageCircle aria-hidden="true" className="size-4" />
                </a>
                <a href="#residences" className="px-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Explore residences
                </a>
              </div>
              <ul data-left-fade className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium">
                {TRUST.map((item) => (
                  <li key={item} data-trust className="flex items-center gap-2">
                    <Check aria-hidden="true" className="size-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* right: lead form in the corner */}
            <div data-form-scroll className="mt-8 lg:order-3 lg:mt-0 lg:justify-self-end">
              <div
                id="hero-form"
                data-form-card
                className="mx-auto w-full max-w-md scroll-mt-28 rounded-[1.75rem] bg-background p-5 text-foreground shadow-[0_28px_70px_-28px_rgba(0,0,0,0.5)] sm:p-6 lg:mx-0 lg:w-[19.5rem] xl:w-[21rem]"
              >
                <h2 className="text-xl font-semibold tracking-[-0.02em]">Book a site visit</h2>
                <p className="mb-4 mt-1 text-sm text-muted-foreground">Leave your number and we will call you back.</p>
                <LeadForm nameRef={nameRef} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}