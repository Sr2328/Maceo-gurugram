import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";
import { AMENITY_GROUPS, CONNECTIVITY, DISTANCES, PROJECT_FACTS, RESIDENCES, TRUST, getResidence, neighbours } from "@/lib/residences";
import { MaskedWords } from "./masked-words";

/* ------------------------------------------------------------------
   Detail page for one residence. Content comes from @/lib/residences.
   Lead form: empty LEAD_ENDPOINT = the form opens WhatsApp instead.
------------------------------------------------------------------- */
const PHONE = "+917838544277";
const WHATSAPP_NUMBER = "917838544277";
const LEAD_ENDPOINT = ""; // Formspree / Web3Forms / Apps Script URL

const wa = (message: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};
const DEEP_RED = "oklch(0.5 0.19 28)";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "amenities", label: "Amenities" },
  { id: "location", label: "Location" },
  { id: "enquire", label: "Enquire" },
  { id: "layouts", label: "Other layouts" },
];

const roundBtn =
  "grid size-11 shrink-0 place-items-center rounded-full border border-foreground/20 transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/* ---------- Enquiry form ---------- */
type Status = "idle" | "sending" | "sent" | "whatsapp";

function EnquiryForm({ defaultInterest }: { defaultInterest: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const openedAt = useRef(Date.now());
  const [today] = useState(() => new Date().toLocaleDateString("en-CA"));
  const field =
    "w-full rounded-xl border border-border bg-background px-4 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm";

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
    const visit = String(data.get("visit") ?? "");
    const visitText = visit ? `, and would like to visit on ${visit.split("-").reverse().join("-")}` : "";
    const lead = { name: data.get("name"), phone, interest: data.get("interest"), visit, source: "residence-detail", page: window.location.href };
    const message = `Hello, I'm ${lead.name} (${phone}). I'm interested in the ${lead.interest} at TARC Maceo, Sector 91${visitText}. Please call me back.`;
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
      <input name="name" required placeholder="Your name" autoComplete="name" className={field} />
      <input name="phone" required type="tel" inputMode="tel" placeholder="Mobile number" autoComplete="tel" className={field} />
      <select name="interest" aria-label="Interested in" defaultValue={defaultInterest} className={field}>
        {RESIDENCES.map((item) => (
          <option key={item.id}>{item.name}</option>
        ))}
      </select>
      <label className="grid gap-1 text-xs text-muted-foreground">
        Preferred visit day (optional)
        <input name="visit" type="date" min={today} className={field} />
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <p aria-live="polite" className={cn("min-h-4 text-[11px] leading-snug", error ? "text-destructive" : "text-muted-foreground")}>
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

/* ---------- Page ---------- */
export function ResidenceDetailPage({ slug }: { slug: string }) {
  const residence = getResidence(slug);
  const reducedMotion = useReducedMotion();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState("overview");
  const [group, setGroup] = useState(0);
  const [formInView, setFormInView] = useState(false);

  /* a new residence always opens at the top */
  useIsoLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setActive("overview");
    setGroup(0);
  }, [slug]);

  /* which section is on screen decides the active tab */
  useEffect(() => {
    const ids = ["overview", "amenities", "location", "layouts"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => spy.observe(el));
    return () => spy.disconnect();
  }, [slug]);

  /* the phone bar hides while the form is on screen */
  useEffect(() => {
    const form = document.getElementById("enquire");
    if (!form) return;
    const watch = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting), { threshold: 0.15 });
    watch.observe(form);
    return () => watch.disconnect();
  }, [slug]);

  /* keep the active tab in view when the tab strip scrolls sideways (phones) */
  useEffect(() => {
    const nav = navRef.current;
    const button = nav?.querySelector<HTMLElement>("[aria-current='true']");
    if (!nav || !button) return;
    nav.scrollTo({ left: button.offsetLeft - (nav.clientWidth - button.offsetWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
  }, [active, reducedMotion]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActive(id);
    el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    if (id === "enquire") {
      window.setTimeout(() => el.querySelector<HTMLInputElement>("input[name='name']")?.focus({ preventScroll: true }), reducedMotion ? 0 : 650);
    }
  };

  /* amenity chips: the list re-enters when the group changes */
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || reducedMotion) return;
    const tween = gsap.fromTo(panel.querySelectorAll("[data-amenity]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, ease: "power3.out", clearProps: "all" });
    return () => {
      tween.kill();
    };
  }, [group, slug, reducedMotion]);

  /* Intro + scroll animation */
  useIsoLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(page);

    mm.add({ wide: "(min-width: 1024px)", compact: "(max-width: 1023.98px)" }, (ctx) => {
      const { wide } = ctx.conditions as { wide: boolean };

      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-hero-card]", { autoAlpha: 0, y: 40, duration: 1 }, 0)
        .from("[data-hero-img]", { scale: 1.18, duration: 1.8 }, 0)
        .from("[data-title-word]", { yPercent: 115, duration: 1.1, stagger: 0.09 }, 0.35)
        .from("[data-hero-fade]", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.08 }, 0.6)
        .from("[data-facts-card]", { autoAlpha: 0, x: wide ? 50 : 0, y: wide ? 0 : 30, duration: 1 }, 0.3)
        .from("[data-fact-row]", { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.06 }, 0.8);

      /* the photo drifts slower than the page */
      gsap.to("[data-hero-media]", {
        yPercent: wide ? 9 : 5,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero-card]", start: "top top", end: "bottom top", scrub: true },
      });

      /* sections come in as they are reached */
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, { autoAlpha: 0, y: 32, duration: 0.9, ease: "power3.out", clearProps: "all", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        gsap.from(group.children, {
          autoAlpha: 0,
          y: 24,
          duration: 0.8,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "all",
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
        });
      });
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.07,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-heading-word]", start: "top 92%", once: true },
      });
      gsap.from("[data-bar]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.2,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-bars]", start: "top 85%", once: true },
      });
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [slug, reducedMotion]);

  if (!residence) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 text-center sm:px-8">
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">We could not find that residence</h1>
        <Link to="/" hash="residences" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to all residences
        </Link>
      </div>
    );
  }

  const { index, prev, next } = neighbours(slug);
  const others = RESIDENCES.filter((item) => item.id !== slug);
  const roomsText = residence.rooms.length ? residence.rooms.join(", ") : "Shared on request";
  const askMessage = (what: string) => `Hello, please share the ${what} for the ${residence.name} at TARC Maceo, Sector 91.`;
  const maxKm = Math.max(...DISTANCES.map((d) => d.km));

  const facts = [
    { label: "Size", value: residence.area },
    { label: "Layout", value: roomsText },
    { label: "Possession", value: "Ready to move" },
    { label: "Approvals", value: "OC received · HRERA registered" },
    { label: "Ownership", value: "Freehold" },
    { label: "Price", value: "On request" },
  ];

  return (
    <div ref={pageRef} className="bg-background pb-24 lg:pb-0">
      <div className="mx-auto max-w-[96rem] px-5 pt-24 sm:px-8 sm:pt-28 lg:px-14">
        {/* ---------- Breadcrumb ---------- */}
        <nav aria-label="Breadcrumb" data-hero-fade className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link to="/" hash="residences" className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" /> All residences
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{residence.name}</span>
        </nav>

        <div className="grid gap-3 md:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-5">
          {/* ---------- Hero card ---------- */}
          <section
            data-hero-card
            aria-labelledby="residence-title"
            className="relative isolate flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary to-foreground text-background sm:min-h-[30rem] md:rounded-[2rem] lg:min-h-[36rem]"
          >
            <div data-hero-media aria-hidden="true" className="absolute inset-x-0 -top-[6%] -z-10 h-[112%]">
              <img
                data-hero-img
                src={residence.image}
                alt=""
                fetchPriority="high"
                decoding="async"
                onError={hideBroken}
                draggable={false}
                className="size-full object-cover"
              />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/15 to-foreground/20" />

            <div className="flex items-start justify-between gap-3 p-4 md:p-6">
              <span data-hero-fade className="rounded-full bg-foreground/55 px-3 py-1 text-xs font-medium">
                Ready to move
              </span>
              <div data-hero-fade className="flex items-center gap-2">
                <span className="mr-1 text-xs font-medium tabular-nums" aria-label={`Residence ${index + 1} of ${RESIDENCES.length}`}>
                  0{index + 1} / 0{RESIDENCES.length}
                </span>
                <Link
                  to="/residences/$slug"
                  params={{ slug: prev.id }}
                  aria-label={`Previous residence: ${prev.name}`}
                  className="grid size-10 place-items-center rounded-full border border-background/40 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  to="/residences/$slug"
                  params={{ slug: next.id }}
                  aria-label={`Next residence: ${next.name}`}
                  className="grid size-10 place-items-center rounded-full border border-background/40 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>

            <div className="p-4 pt-24 md:p-8">
              <p data-hero-fade className="mb-3 flex items-center gap-1.5 text-sm font-medium text-background/90">
                <MapPin aria-hidden="true" className="size-4" /> TARC Maceo, Sector 91, Gurugram
              </p>
              <h1 id="residence-title" className="max-w-3xl text-5xl font-normal leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                {residence.name.split(" ").map((word, i) => (
                  <span key={`${word}-${i}`} className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <span data-title-word className="inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h1>
              <div data-hero-fade className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-full bg-background/20 px-3 py-1.5">{residence.area}</span>
                <span className="rounded-full bg-background/20 px-3 py-1.5">Price on request</span>
              </div>
            </div>
          </section>

          {/* ---------- Quick facts card ---------- */}
          <aside data-facts-card aria-label={`${residence.name} at a glance`} className="flex flex-col rounded-[1.75rem] bg-secondary p-5 md:rounded-[2rem] md:p-6">
            <p className="text-sm text-muted-foreground">(At a glance)</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em]">{residence.name}</h2>
            <dl className="mt-4 divide-y divide-foreground/10 text-sm">
              {facts.map((fact) => (
                <div key={fact.label} data-fact-row className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="text-right font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap items-center gap-2 lg:mt-auto lg:pt-5">
              <button
                type="button"
                onClick={() => jump("enquire")}
                className="group inline-flex min-h-12 flex-1 items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-5 text-sm font-semibold text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Request a call back
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-colors group-hover:bg-background group-hover:text-primary">
                  <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                </span>
              </button>
              <a href={`tel:${PHONE}`} aria-label={`Call about the ${residence.name}`} className={roundBtn}>
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a href={wa(askMessage("price sheet"))} target="_blank" rel="noreferrer" aria-label={`WhatsApp about the ${residence.name}`} className={roundBtn}>
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </aside>

          {/* ---------- Sticky tabs ---------- */}
          <div className="sticky top-[4.25rem] z-30 -mx-5 bg-background px-5 py-2 sm:-mx-8 sm:px-8 lg:-mx-14 lg:col-span-2 lg:px-14">
            <div ref={navRef} role="tablist" aria-label="Sections" className="flex gap-1.5 overflow-x-auto border-b border-border pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active === tab.id}
                  aria-current={active === tab.id}
                  onClick={() => jump(tab.id)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active === tab.id ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* ---------- Main column ---------- */}
          <div className="min-w-0 space-y-16 py-6 md:space-y-24 md:py-10">
            {/* Overview */}
            <section id="overview" aria-labelledby="overview-heading" className="scroll-mt-40">
              <p data-reveal className="text-sm text-muted-foreground">(Overview)</p>
              <h2 id="overview-heading" className="mt-4 max-w-2xl text-4xl font-normal leading-[1.02] tracking-[-0.045em] md:text-5xl">
                <MaskedWords text={`About the ${residence.name}`} />
              </h2>
              <div data-reveal className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-muted-foreground">
                <p>{residence.desc}</p>
                <p>
                  It sits inside Maceo, a ready-to-move community of 788 homes across 16 towers of 13 floors, on about 15.6 acres with around 80% open space.
                </p>
              </div>

              <h3 data-reveal className="mt-10 text-sm font-semibold">What this layout offers</h3>
              <ul data-stagger className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {residence.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 border-t border-border pt-3 text-base">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>

              <h3 data-reveal className="mt-12 text-sm font-semibold">The project at a glance</h3>
              <dl data-stagger className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PROJECT_FACTS.map((fact) => (
                  <div key={fact.label} className="rounded-[1.25rem] bg-secondary p-4">
                    <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                    <dd className="mt-1 text-lg font-semibold leading-snug tracking-[-0.02em]">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <ul data-reveal className="mt-4 flex flex-wrap gap-2">
                {TRUST.map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 px-3.5 py-1.5 text-sm">
                    <Check aria-hidden="true" className="size-4 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>

              {/* floor plan on request */}
              <div data-reveal className="mt-12 rounded-[1.5rem] bg-foreground p-6 text-background sm:p-8">
                <p className="text-lg font-medium leading-snug sm:text-xl">Floor plan and price sheet for the {residence.name}</p>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-background/75">
                  Sizes are indicative and prices change often, so we share the latest plan and price sheet when you ask.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a
                    href={wa(askMessage("floor plan and price sheet"))}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-sm font-semibold text-primary transition-colors hover:border-background hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Ask on WhatsApp <ArrowRight aria-hidden="true" className="size-4" />
                  </a>
                  <a
                    href={`tel:${PHONE}`}
                    className="inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-sm font-semibold text-primary transition-colors hover:border-background hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Call us
                  </a>
                </div>
              </div>
            </section>

            {/* Amenities */}
            <section id="amenities" aria-labelledby="amenities-heading" className="scroll-mt-40">
              <p data-reveal className="text-sm text-muted-foreground">(Amenities)</p>
              <h2 id="amenities-heading" className="mt-4 max-w-2xl text-4xl font-normal leading-[1.02] tracking-[-0.045em] md:text-5xl">
                <MaskedWords text="Everything inside the community" />
              </h2>
              <div data-reveal className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Amenity groups">
                {AMENITY_GROUPS.map((item, i) => (
                  <button
                    key={item.name}
                    type="button"
                    role="tab"
                    id={`amenity-tab-${i}`}
                    aria-selected={group === i}
                    aria-controls="amenity-panel"
                    onClick={() => setGroup(i)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      group === i ? "border-primary bg-primary text-primary-foreground" : "border-foreground/20 hover:border-foreground",
                    )}
                  >
                    {item.name}
                    <span className="ml-1.5 text-xs opacity-70">{item.items.length}</span>
                  </button>
                ))}
              </div>
              <ul ref={panelRef} id="amenity-panel" role="tabpanel" aria-labelledby={`amenity-tab-${group}`} className="mt-6 grid gap-3 sm:grid-cols-2">
                {AMENITY_GROUPS[group].items.map((item) => (
                  <li key={item} data-amenity className="flex items-center gap-3 rounded-[1.25rem] bg-secondary px-4 py-3.5 text-base">
                    <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Location */}
            <section id="location" aria-labelledby="location-heading" className="scroll-mt-40">
              <p data-reveal className="text-sm text-muted-foreground">(Location)</p>
              <h2 id="location-heading" className="mt-4 max-w-2xl text-4xl font-normal leading-[1.02] tracking-[-0.045em] md:text-5xl">
                <MaskedWords text="Sector 91, New Gurugram" />
              </h2>
              <p data-reveal className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Easy access to the main roads and corridors around New Gurugram. Several schools and hospitals are within a few kilometres.
              </p>
              <ul data-bars className="mt-8 space-y-5">
                {DISTANCES.map((distance) => (
                  <li key={distance.label}>
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="font-medium">{distance.label}</span>
                      <span className="text-muted-foreground">{distance.text}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div data-bar className="h-full rounded-full bg-primary" style={{ width: `${Math.max(8, (distance.km / maxKm) * 100)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <ul data-reveal className="mt-6 flex flex-wrap gap-2">
                {CONNECTIVITY.map((road) => (
                  <li key={road} className="rounded-full bg-secondary px-3.5 py-1.5 text-sm">
                    {road}
                  </li>
                ))}
              </ul>
              <p data-reveal className="mt-4 text-xs text-muted-foreground">Distances are approximate.</p>
              <Link
                to="/"
                hash="location"
                data-reveal
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                See the location map <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </section>
          </div>

          {/* ---------- Enquiry card: beside the sections on desktop, after them on phones ---------- */}
          <div className="py-2 lg:py-10">
            <div
              id="enquire"
              className="scroll-mt-40 rounded-[1.75rem] bg-secondary p-5 sm:p-6 md:rounded-[2rem] lg:sticky lg:top-40"
            >
              <p className="text-sm text-muted-foreground">(Enquire)</p>
              <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em]">Request a call back</h2>
              <p className="mb-4 mt-1 text-[13px] text-muted-foreground">
                Tell us about the {residence.name}. We will share the price sheet and floor plan.
              </p>
              <EnquiryForm key={slug} defaultInterest={residence.name} />
              <div className="mt-4 flex items-center gap-2 border-t border-foreground/10 pt-4">
                <p className="flex-1 text-xs text-muted-foreground">Or reach us directly</p>
                <a href={`tel:${PHONE}`} aria-label={`Call about the ${residence.name}`} className={roundBtn}>
                  <Phone aria-hidden="true" className="size-4" />
                </a>
                <a href={wa(askMessage("price and availability"))} target="_blank" rel="noreferrer" aria-label={`WhatsApp about the ${residence.name}`} className={roundBtn}>
                  <MessageCircle aria-hidden="true" className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Other layouts ---------- */}
      <section id="layouts" aria-labelledby="layouts-heading" className="scroll-mt-40 px-5 py-16 sm:px-8 md:py-24 lg:px-14">
        <div className="mx-auto max-w-[96rem]">
          <p data-reveal className="text-sm text-muted-foreground">(More layouts)</p>
          <h2 id="layouts-heading" className="mt-4 max-w-2xl text-4xl font-normal leading-[1.02] tracking-[-0.045em] md:text-5xl">
            <MaskedWords text="Other homes at Maceo" />
          </h2>
          <ul data-stagger className="mt-10 grid auto-rows-[12.5rem] grid-cols-2 gap-3 md:gap-4 lg:auto-rows-[17rem] lg:grid-cols-4">
            {others.map((item) => (
              <li key={item.id}>
                <Link
                  to="/residences/$slug"
                  params={{ slug: item.id }}
                  className="group relative isolate flex size-full flex-col justify-between overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-primary to-foreground p-3 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:rounded-[1.75rem] md:p-4"
                >
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    onError={hideBroken}
                    draggable={false}
                    className="absolute inset-0 -z-10 size-full scale-110 object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-100"
                  />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/10 to-foreground/10" />
                  <span className="w-fit rounded-full bg-foreground/55 px-3 py-1 text-xs font-medium">{item.area}</span>
                  <div className="flex items-end justify-between gap-3">
                    <h3 className="text-base font-semibold leading-tight tracking-[-0.02em] md:text-xl">{item.name}</h3>
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground md:size-10">
                      <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* closing call to action */}
          <div
            data-reveal
            className="mt-16 flex flex-col gap-6 rounded-[1.75rem] p-6 text-primary-foreground sm:p-8 md:flex-row md:items-center md:justify-between md:rounded-[2rem] md:p-10"
            style={{ backgroundImage: `linear-gradient(to bottom right, var(--primary), ${DEEP_RED})` }}
          >
            <div>
              <p className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-4xl">See the {residence.name} in person.</p>
              <p className="mt-2 text-sm text-primary-foreground/85">Walk through the community, the amenities and the home you are considering.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => jump("enquire")}
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-background p-1.5 pr-5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                href={wa(askMessage("price and availability"))}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp TARC Maceo"
                className="grid size-12 place-items-center rounded-full border border-primary-foreground/60 transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Phone action bar: call, WhatsApp, request. Hides while the form is on screen ---------- */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-border bg-background p-3 transition-transform duration-300 lg:hidden",
          formInView ? "translate-y-full" : "translate-y-0",
        )}
        aria-hidden={formInView}
      >
        <a href={`tel:${PHONE}`} tabIndex={formInView ? -1 : 0} aria-label={`Call about the ${residence.name}`} className={roundBtn}>
          <Phone aria-hidden="true" className="size-4" />
        </a>
        <a href={wa(askMessage("price and availability"))} target="_blank" rel="noreferrer" tabIndex={formInView ? -1 : 0} aria-label={`WhatsApp about the ${residence.name}`} className={roundBtn}>
          <MessageCircle aria-hidden="true" className="size-4" />
        </a>
        <button
          type="button"
          tabIndex={formInView ? -1 : 0}
          onClick={() => jump("enquire")}
          className="group inline-flex min-h-11 flex-1 items-center justify-between gap-3 rounded-full bg-foreground p-1 pl-5 text-sm font-semibold text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Request a call back
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </button>
      </div>
    </div>
  );
}