import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All content lives in this file. Photos reuse the Residences images
   (/public/images/maceo/). Missing photos fall back to a coral tile.
------------------------------------------------------------------- */
const PHONE = "+917838544277";
const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;

const HEADING = "Popular choice";
const TAGLINE = "Three layouts, all ready to move in.";
const FULL_LIST_MESSAGE = "Hello, please share the full price sheet for all residences at TARC Maceo, Sector 91.";

const CYCLE_SECONDS = 4; // the statement below changes to the next layout every 4 seconds
const EXIT_SECONDS = 0.45;

const CHOICES = [
  {
    id: "2-bhk",
    name: "2 BHK",
    area: "1,310 – 1,404 sq ft",
    headline: "smart, bright and easy to live in.",
    accentWords: 2,
    desc: "Open living and dining, a good fit for small families and first homes in Gurugram.",
    specs: ["2 bedrooms", "Living and dining", "Covered parking"],
    image: "/images/maceo/residence-2bhk.jpg",
  },
  {
    id: "3-bhk",
    name: "3 BHK",
    area: "1,862 – 2,320 sq ft",
    headline: "room for the whole family to grow.",
    accentWords: 3,
    desc: "Larger living areas with garden or pond views and space for a family lounge.",
    specs: ["3 bedrooms", "Large living area", "Garden or pond views"],
    image: "/images/maceo/residence-3bhk.jpg",
  },
  {
    id: "3-bhk-study-servant",
    name: "3 BHK + Study + Servant",
    area: "Size on request",
    headline: "space to work and space to live.",
    accentWords: 4,
    desc: "Three bedrooms plus a study and a servant room, made for working from home and extended families.",
    specs: ["3 bedrooms", "Study room", "Servant room"],
    image: "/images/maceo/residence-3bhk-study.jpg",
  },
];

/* ------------------------------------------------------------------ */

const N = CHOICES.length;
const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};
const messageFor = (name: string) =>
  `Hello, please share the price and availability for the ${name} at TARC Maceo, Sector 91.`;

function MaskedWords({ text, mark, className }: { text: string; mark: string; className?: (index: number) => string }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] align-bottom">
            <span {...{ [mark]: "" }} className={cn("inline-block will-change-transform", className?.(index))}>
              {word}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

export function PopularChoiceSection() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const leaving = useRef(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  activeRef.current = active;
  const current = CHOICES[active];

  /* Old details slide away, then the next layout's details rise in */
  const advance = (next: number) => {
    if (next === activeRef.current || leaving.current) return;
    const out = sectionRef.current?.querySelectorAll("[data-detail-line], [data-detail-fade]");
    if (reducedMotion || !out?.length) {
      setActive(next);
      return;
    }
    leaving.current = true;
    gsap.to(out, {
      yPercent: -110,
      autoAlpha: 0,
      duration: EXIT_SECONDS,
      stagger: 0.025,
      ease: "power3.in",
      overwrite: true,
      onComplete: () => {
        leaving.current = false;
        setActive(next);
      },
    });
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  /* Infinite loop: every 4 seconds the next layout takes over the black area */
  useIsoLayoutEffect(() => {
    timerRef.current?.kill();
    timerRef.current = null;
    if (reducedMotion) return;
    timerRef.current = gsap.delayedCall(CYCLE_SECONDS - EXIT_SECONDS, () => advance((activeRef.current + 1) % N));
    return () => {
      timerRef.current?.kill();
    };
  }, [active, reducedMotion]);

  useEffect(() => {
    timerRef.current?.paused(paused || !inView);
  }, [paused, inView, active]);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    const lines = section.querySelectorAll("[data-detail-line]");
    const fades = section.querySelectorAll("[data-detail-fade]");
    const a = gsap.fromTo(lines, { yPercent: 115, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.95, stagger: 0.06, ease: "power4.out" });
    const b = gsap.fromTo(fades, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.09, delay: 0.25, ease: "power3.out" });
    return () => {
      a.kill();
      b.kill();
    };
  }, [active, reducedMotion]);

  /* Scroll entrance */
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-head-word]", {
        yPercent: 118,
        rotate: 3,
        autoAlpha: 0,
        transformOrigin: "0% 100%",
        duration: 1.2,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 88%", once: true },
      });
      gsap.from("[data-head-fade]", {
        autoAlpha: 0,
        y: 20,
        duration: 0.9,
        stagger: 0.12,
        delay: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 90%", once: true },
      });
      gsap.from("[data-choice]", {
        autoAlpha: 0,
        y: 60,
        duration: 1.1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-track]", start: "top 88%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="popular-choice" ref={sectionRef} aria-labelledby="popular-heading" className="scroll-mt-20 bg-secondary pt-20 md:pt-28">
      {/* ---------- Light top: heading row ---------- */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
        <div data-head className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="popular-heading" className="text-4xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-5xl xl:text-6xl">
              <MaskedWords text={HEADING} mark="data-head-word" />
            </h2>
            <p data-head-fade className="mt-3 max-w-md text-sm font-medium text-muted-foreground sm:text-base">{TAGLINE}</p>
          </div>
          <a
            data-head-fade
            href={wa(FULL_LIST_MESSAGE)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/30 px-5 text-sm font-semibold transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Full price sheet
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>

      {/* ---------- Cards sit half on the light area, half on the black area ---------- */}
      <div className="mt-10 bg-[linear-gradient(to_bottom,transparent_50%,var(--foreground)_50%)] md:mt-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-14">
          <ul
            data-track
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible md:gap-6 [&::-webkit-scrollbar]:hidden"
          >
            {CHOICES.map((item, i) => (
              <li key={item.id} data-choice className="w-[82%] shrink-0 snap-center sm:w-auto">
                <article className="flex h-full flex-col gap-4 rounded-[1.75rem] bg-background p-3 text-foreground shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-primary to-foreground">
                    <img
                      src={item.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      onLoad={refreshTriggers}
                      onError={hideBroken}
                      draggable={false}
                      className="size-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-semibold text-primary">
                      Ready to move
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 px-2">
                    <h3 className="flex items-start gap-2 text-lg font-semibold leading-tight tracking-[-0.02em] md:text-xl">
                      <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs font-medium">
                      <span className="rounded-md bg-secondary px-2.5 py-1">{item.area}</span>
                      <span className="rounded-md bg-secondary px-2.5 py-1">{item.specs[0]}</span>
                      <span className="rounded-md bg-secondary px-2.5 py-1 text-primary">Price on request</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-2 pb-2">
                    <a
                      href={wa(messageFor(item.name))}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Book a visit
                      <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                    </a>
                    <button
                      type="button"
                      onClick={() => advance(i)}
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-foreground/25 px-4 text-sm font-semibold transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Learn more
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---------- Black area: big statement that changes by itself every 4 seconds ---------- */}
      <div
        className="bg-foreground px-5 pb-16 pt-14 text-background sm:px-8 md:pb-24 md:pt-20 lg:px-14"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div key={current.id} className="mx-auto max-w-7xl">
          <p className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl md:text-6xl xl:text-7xl" aria-live="polite">
            <MaskedWords text={`Maceo – ${current.name}`} mark="data-detail-line" className={(i) => (i >= 2 ? "text-primary" : "")} />
          </p>
          <p className="mt-2 text-3xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl md:mt-3 md:text-right md:text-6xl xl:text-7xl">
            <MaskedWords text={current.headline} mark="data-detail-line" className={(i) => (i < current.accentWords ? "text-primary" : "")} />
          </p>

          <div className="mt-10 grid gap-6 border-t border-background/20 pt-8 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
            <div className="max-w-xl">
              <p data-detail-fade className="text-sm font-medium leading-relaxed text-background/75 sm:text-base">{current.desc}</p>
              <ul data-detail-fade className="mt-4 flex flex-wrap gap-2 text-sm">
                {current.specs.map((spec) => (
                  <li key={spec} className="rounded-full border border-background/30 px-3.5 py-1.5 font-medium">{spec}</li>
                ))}
              </ul>
            </div>
            <div data-detail-fade className="flex flex-wrap items-center gap-2">
              <a
                href={wa(messageFor(current.name))}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Get price sheet
                <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
              </a>
              <a href={`tel:${PHONE}`} aria-label={`Call about the ${current.name}`} className="grid size-11 place-items-center rounded-full border border-background/40 transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a href={wa(messageFor(current.name))} target="_blank" rel="noreferrer" aria-label={`WhatsApp about the ${current.name}`} className="grid size-11 place-items-center rounded-full border border-background/40 transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl items-center gap-2" role="group" aria-label="Choose a layout">
          {CHOICES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show the ${item.name}`}
              aria-current={i === active}
              onClick={() => advance(i)}
              className={cn("h-1.5 rounded-full transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === active ? "w-10 bg-primary" : "w-1.5 bg-background/30 hover:bg-background/60")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}