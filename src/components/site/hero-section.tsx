import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All hero content lives in this file.
   HERO_BG is the 2400 x 1200 image (white top, red band, towers standing on it).
   Save it as /public/images/maceo/hero-bg.webp (an optimised copy is included).
   Facts about the image the layout relies on:
   - the top 50% is pure white, so it melts into the page
   - the red band starts at exactly 50% height
   - the towers fill about 19% to 78% of the width, leaving red strips at both sides
------------------------------------------------------------------- */
const HERO_BG = "/hero-bg.webp";
const HERO_ALT = "TARC Maceo residential towers in Sector 91, Gurugram";
const BAND_TOP = "#d6382f"; // colours sampled from the image so the blocks below blend in
const BAND_BOTTOM = "#c5362e";

const PHONE = "+917838544277";
const WHATSAPP_NUMBER = "917838544277";
const LEAD_ENDPOINT = ""; // Formspree / Web3Forms / Apps Script URL. Empty = the form opens WhatsApp instead.

const EYEBROW = "Sector 91, Gurugram";
const COPY = "Generous homes, open lawns and the quiet presence of water, all in a community ready to welcome you.";
const HEADLINE = ["Live in", "open air."];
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
    "w-full rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-ring/40";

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
    } catch {
      window.open(wa(message), "_blank");
      setStatus("whatsapp");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-2.5">
      <input ref={nameRef} name="name" required placeholder="Your name" autoComplete="name" className={field} />
      <input name="phone" required type="tel" inputMode="tel" placeholder="Mobile number" autoComplete="tel" className={field} />
      <select name="interest" aria-label="Interested in" defaultValue={INTERESTS[0]} className={field}>
        {INTERESTS.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p aria-live="polite" className={cn("min-h-4 text-xs leading-snug", error || status === "error" ? "text-destructive" : "text-muted-foreground")}>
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

    mm.add({ wide: "(min-width: 1280px)" }, (ctx) => {
      const { wide } = ctx.conditions as { wide: boolean };
      const range = { trigger: hero, start: "top top", end: "bottom top" } as const;

      /* ---------- Intro ---------- */
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-wordmark-letter]", { yPercent: 115, duration: 1.3, stagger: 0.08 }, 0.1)
        .from("[data-by]", { autoAlpha: 0, x: -14, duration: 0.8 }, 0.8)
        .from("[data-hero-top] > *", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1 }, 0.45)
        .from("[data-stage-band]", { scaleY: 0, transformOrigin: "50% 100%", duration: 1.4, ease: "power3.inOut" }, 0.3)
        .fromTo(
          "[data-stage-img]",
          { clipPath: "inset(100% 0% 0% 0%)", scale: 1.1 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.8, ease: "power4.out" },
          0.3,
        )
        .from("[data-headline-word]", { yPercent: 115, duration: 1.05, stagger: 0.09 }, 1)
        .from("[data-left-fade]", { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.09 }, 1.15)
        .from("[data-form-card]", { autoAlpha: 0, x: wide ? 60 : 0, y: wide ? 0 : 40, duration: 1.1 }, 1.1);

      /* ---------- Scroll: wordmark letters drift apart, rises and softens ---------- */
      gsap.to("[data-wordmark-row]", {
        columnGap: wide ? "0.12em" : "0.05em",
        ease: "none",
        scrollTrigger: { ...range, end: "bottom 35%", scrub: 0.6 },
      });
      gsap.to("[data-wordmark]", {
        yPercent: wide ? -22 : -12,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { ...range, end: "bottom 45%", scrub: 0.6 },
      });

      /* ---------- Scroll: the whole scene pushes toward you ---------- */
      gsap.to("[data-stage-scroll]", {
        scale: wide ? 1.08 : 1.05,
        transformOrigin: "50% 100%",
        ease: "none",
        scrollTrigger: { ...range, scrub: 0.7 },
      });

      /* ---------- Scroll: side content lifts at different speeds ---------- */
      gsap.to("[data-left-scroll]", { y: wide ? -50 : -16, ease: "none", scrollTrigger: { ...range, scrub: 0.6 } });
      gsap.to("[data-form-scroll]", { y: wide ? -80 : -24, ease: "none", scrollTrigger: { ...range, scrub: 0.8 } });
      gsap.to("[data-hero-top]", { y: wide ? -40 : -16, autoAlpha: 0.2, ease: "none", scrollTrigger: { ...range, end: "bottom 50%", scrub: 0.6 } });
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section id="top" ref={heroRef} aria-label="TARC Maceo, Sector 91, Gurugram" className="relative scroll-mt-24 overflow-x-clip bg-background pt-24 sm:pt-28">
      {/* ---------- White top: wordmark left, copy right ---------- */}
      <div className="relative z-20 mx-auto grid max-w-[90rem] gap-5 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14">
        {/* font size is set once here (in em the rest scales from it) */}
        <div data-wordmark className="flex items-start text-[clamp(4rem,11vw,11rem)] leading-none">
          <span
            data-wordmark-row
            aria-hidden="true"
            className="flex select-none gap-0 font-semibold leading-[0.9] tracking-[-0.06em] text-primary"
          >
            {"Maceo".split("").map((letter, index) => (
              /* right padding stops the mask from clipping the curve of the letter; the negative margin keeps the spacing unchanged */
              <span key={`${letter}-${index}`} className="-mr-[0.08em] inline-block overflow-hidden pb-[0.08em] pr-[0.08em]">
                <span data-wordmark-letter className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
          </span>
          {/* top of "BY TARC" lines up with the top of the o (x-height), right beside it */}
          <span
            data-by
            className="ml-[0.1em] mt-[0.3em] text-[max(0.16em,0.8rem)] font-semibold uppercase leading-[1.15] tracking-wide text-foreground"
          >
            by<br />TARC
          </span>
        </div>

        <div data-hero-top className="max-w-md lg:text-right">
          <p className="mb-2.5 flex items-center gap-2 text-sm font-semibold lg:justify-end">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
            {EYEBROW}
          </p>
          <p className="text-balance text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">{COPY}</p>
        </div>
      </div>
      <h1 className="sr-only">TARC Maceo, Sector 91, Gurugram. Live in open air.</h1>

      {/* ---------- Stage: the image is the background; content sits on its red strips ---------- */}
      <div className="relative z-10 mt-4 sm:-mt-[4vw] xl:-mt-[8vw]">
        <div data-stage-scroll className="relative isolate xl:mx-auto xl:w-[80vw] xl:max-w-[92rem]">
          {/* wide screens: the red band continues beside the image. It sits inside this wrapper, so it
              scales and moves together with the image and no seam can ever appear */}
          <div
            data-stage-band
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -z-10 hidden h-1/2 w-screen -translate-x-1/2 xl:block"
            style={{ background: `linear-gradient(to bottom, ${BAND_TOP}, ${BAND_BOTTOM})` }}
          />
          <img
            data-stage-img
            src={HERO_BG}
            alt={HERO_ALT}
            width={2400}
            height={1200}
            fetchPriority="high"
            decoding="async"
            onLoad={refreshTriggers}
            onError={hideBroken}
            draggable={false}
            className="block aspect-[4/3] w-full object-cover object-bottom sm:aspect-[16/9] xl:aspect-[2/1]"
          />
        </div>

        {/* phones and tablets: a red block under the image that continues its colour.
            wide screens (xl): the children are placed on the red strips beside the towers */}
        <div
          className="px-5 pb-10 pt-6 text-primary-foreground sm:px-8 xl:contents"
          style={{ background: `linear-gradient(to bottom, ${BAND_TOP}, ${BAND_BOTTOM})` }}
        >
          {/* left strip: headline + CTAs */}
          <div data-left-scroll className="xl:absolute xl:bottom-[7%] xl:left-[2.5vw] xl:w-[clamp(14rem,19vw,19rem)]">
            <p className="text-4xl font-semibold leading-[1] tracking-[-0.04em] sm:text-5xl xl:text-[clamp(1.9rem,2.7vw,3rem)]" aria-hidden="true">
              {HEADLINE.map((line) => (
                <span key={line} className="block overflow-hidden pb-[0.1em]">
                  <span data-headline-word className="inline-block">
                    {line}
                  </span>
                </span>
              ))}
            </p>
            <div data-left-fade className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={focusForm}
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-background p-1.5 pr-5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                  <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                </span>
                Book a visit
              </button>
              <a
                href={`tel:${PHONE}`}
                aria-label="Call TARC Maceo"
                className="grid size-11 place-items-center rounded-full border border-primary-foreground/60 transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a
                href={wa("Hello, I'd like to know more about TARC Maceo, Sector 91, Gurugram.")}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp TARC Maceo"
                className="grid size-11 place-items-center rounded-full border border-primary-foreground/60 transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          {/* right strip: lead form */}
          <div data-form-scroll className="mt-8 xl:absolute xl:bottom-[6%] xl:right-[2.5vw] xl:mt-0">
            <div
              id="hero-form"
              data-form-card
              className="mx-auto w-full max-w-md scroll-mt-28 rounded-[1.75rem] bg-background p-5 text-foreground shadow-[0_28px_70px_-28px_rgba(0,0,0,0.55)] sm:p-6 xl:mx-0 xl:w-[17rem] xl:p-5 2xl:w-[19rem]"
            >
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Book a site visit</h2>
              <p className="mb-3 mt-1 text-sm text-muted-foreground">Leave your number and we will call you back.</p>
              <LeadForm nameRef={nameRef} />
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}