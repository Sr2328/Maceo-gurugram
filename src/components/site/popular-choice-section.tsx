import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All content lives in this file. Photos reuse the Residences images.
   Missing photos fall back to a coral tile.
------------------------------------------------------------------- */
const PHONE = "+917838544277";
const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;

const FULL_LIST_MESSAGE = "Hello, please share the full price sheet for all residences at TARC Maceo, Sector 91.";
const CYCLE_SECONDS = 4;
const EXIT_SECONDS = 0.45;

const CHOICES = [
  {
    id: "2-bhk",
    name: "2 BHK",
    area: "1,310 – 1,404 sq ft",
    headline: "Smart, bright and easy to live in.",
    desc: "Open living and dining for small families and first homes.",
    specs: ["2 bedrooms", "Living and dining", "Covered parking"],
    image: "/Maceo-2BHK-living.png",
  },
  {
    id: "3-bhk",
    name: "3 BHK",
    area: "1,862 – 2,320 sq ft",
    headline: "Room for the whole family to grow.",
    desc: "Larger living areas with garden or pond views.",
    specs: ["3 bedrooms", "Large living area", "Garden or pond views"],
    image: "/Maceo-3bhk.png",
  },
  {
    id: "3-bhk-study-servant",
    name: "3 BHK + Study + Servant",
    area: "Size on request",
    headline: "Space to work and space to live.",
    desc: "A study and a servant room for home offices and bigger families.",
    specs: ["3 bedrooms", "Study room", "Servant room"],
    image: "/Maceo-Servant-study-3bhk.png",
  },
  {
    id: "4-bhk-servant",
    name: "4 BHK + Servant",
    area: "2,724 sq ft",
    headline: "Our roomiest pick for big families.",
    desc: "Four bedrooms and a servant room, with space for every generation.",
    specs: ["4 bedrooms", "Servant room", "Family living"],
    image: "/Maceo-4bhk-servant.png",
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
          {/* padding + negative margin: g, y, p cut nahi hote */}
          <span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const leaving = useRef(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  activeRef.current = active;
  const current = CHOICES[active];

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
      stagger: 0.02,
      ease: "power3.in",
      overwrite: true,
      onComplete: () => {
        leaving.current = false;
        setActive(next);
      },
    });
  };

  const learnMore = (index: number) => {
    advance(index);
    stageRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  /* The progress bar is the timer for the next layout */
  useIsoLayoutEffect(() => {
    if (reducedMotion || !barRef.current) return;
    const tween = gsap.fromTo(
      barRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: CYCLE_SECONDS - EXIT_SECONDS,
        ease: "none",
        paused: true,
        onComplete: () => advance((activeRef.current + 1) % N),
      },
    );
    timerRef.current = tween;
    return () => {
      tween.kill();
    };
  }, [active, reducedMotion]);

  useEffect(() => {
    timerRef.current?.paused(paused || !inView);
  }, [paused, inView, active, reducedMotion]);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    const lines = section.querySelectorAll("[data-detail-line]");
    const fades = section.querySelectorAll("[data-detail-fade]");
    const a = gsap.fromTo(lines, { yPercent: 125, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.95, stagger: 0.05, ease: "power4.out" });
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
      const head = { trigger: "[data-head]", start: "top 88%", once: true };
      const track = { trigger: "[data-track]", start: "top 85%", once: true };
      gsap.from("[data-head-word]", { yPercent: 125, duration: 1.1, stagger: 0.09, ease: "expo.out", scrollTrigger: { ...head } });
      gsap.from("[data-head-fade]", { autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { ...head } });
      gsap.from("[data-choice]", { autoAlpha: 0, y: 70, duration: 1, stagger: 0.12, ease: "power3.out", clearProps: "all", scrollTrigger: { ...track } });
      gsap.from("[data-choice-img]", { scale: 1.25, duration: 1.6, stagger: 0.12, ease: "power3.out", clearProps: "transform", scrollTrigger: { ...track } });
    });
    return () => mm.revert();
  }, []);

  const big = "text-[2rem] font-normal leading-[1.15] tracking-[-0.04em] sm:text-5xl xl:text-6xl";
  const round =
    "grid size-11 place-items-center rounded-full border border-background/40 transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <section
      id="popular-choice"
      ref={sectionRef}
      aria-labelledby="popular-heading"
      className="scroll-mt-20 bg-secondary pt-14 font-['Open_Sans',sans-serif] md:pt-20"
    >
      {/* ---------- Heading ---------- */}
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-8">
        <div data-head className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-head-fade className="text-base text-muted-foreground">
              (Residences)
            </p>
            <h2 id="popular-heading" className="mt-4 text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl xl:text-6xl">
              <MaskedWords text="Popular choices." mark="data-head-word" />
            </h2>
            <p data-head-fade className="mt-3 text-base text-muted-foreground">
              Four layouts for every family size.
            </p>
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

      {/* ---------- Cards: half on light, half on black ---------- */}
      <div className="mt-4 bg-[linear-gradient(to_bottom,transparent_50%,var(--foreground)_50%)] md:mt-8">
        <div className="mx-auto max-w-[86rem] sm:px-8 lg:px-8">
          <ul
            data-track
            className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 py-8 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-4 [&::-webkit-scrollbar]:hidden"
          >
            {CHOICES.map((item, i) => (
              <li key={item.id} data-choice className="w-[88%] shrink-0 snap-start sm:w-auto">
                <article
                  className={cn(
                    "group/card flex h-full flex-col gap-4 rounded-[1.75rem] bg-background p-3 text-foreground transition-[transform,box-shadow] duration-500 hover:-translate-y-2",
                    "shadow-[0_2px_6px_rgba(0,0,0,0.06),0_18px_30px_-12px_rgba(0,0,0,0.22),0_40px_70px_-30px_rgba(0,0,0,0.55)]",
                    "hover:shadow-[0_4px_10px_rgba(0,0,0,0.08),0_28px_44px_-14px_rgba(0,0,0,0.3),0_56px_90px_-32px_rgba(0,0,0,0.65)]",
                  )}
                >
                  <div className="relative h-56 overflow-hidden lg:h-60 rounded-[1.25rem] bg-gradient-to-br from-foreground/70 to-foreground">
                    <img
                      data-choice-img
                      src={item.image}
                      alt={`${item.name} at TARC Maceo`}
                      loading="lazy"
                      decoding="async"
                      onLoad={refreshTriggers}
                      onError={hideBroken}
                      draggable={false}
                      className="size-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground">
                      Ready to move
                    </span>
                  </div>

                  <div className="flex-1 px-2">
                    <h3 className="flex items-start gap-2 text-xl font-normal leading-tight tracking-[-0.025em]">
                      <MapPin aria-hidden="true" className="mt-1.5 size-4 shrink-0" />
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.area}</p>
                    <p className="text-sm text-muted-foreground">Price on request</p>
                  </div>

                  <div className="grid gap-2 px-1 pb-1 xl:grid-cols-2">
                    <a
                      href={wa(messageFor(item.name))}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-3 text-sm font-semibold text-background transition-colors hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Book a visit
                    </a>
                    <button
                      type="button"
                      onClick={() => learnMore(i)}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-foreground/25 px-3 text-sm font-semibold transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

      {/* ---------- Black area: changes every 4 seconds ---------- */}
      <div
        ref={stageRef}
        className="bg-foreground px-5 pb-14 pt-8 text-background sm:px-8 md:pb-20 md:pt-12 lg:px-8"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div key={current.id} className="mx-auto max-w-[86rem]">
          <p className={cn(big, "min-h-[2.3em] lg:min-h-0")} aria-live="polite">
            <MaskedWords text={`Maceo – ${current.name}`} mark="data-detail-line" className={(i) => (i >= 2 ? "text-primary" : "")} />
          </p>
          <p className={cn(big, "mt-1 min-h-[2.3em] text-background/70 lg:min-h-0")}>
            <MaskedWords text={current.headline} mark="data-detail-line" />
          </p>

          <div className="mt-8 grid gap-6 border-t border-background/20 pt-8 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
            <div className="max-w-xl">
              <p data-detail-fade className="min-h-[3.25rem] text-base leading-relaxed text-background/75">
                {current.desc}
              </p>
              <ul data-detail-fade className="mt-4 flex flex-wrap gap-2 text-sm">
                {current.specs.map((spec) => (
                  <li key={spec} className="rounded-full border border-background/30 px-3.5 py-1.5">
                    {spec}
                  </li>
                ))}
              </ul>
            </div>
            <div data-detail-fade className="flex flex-wrap items-center gap-2">
              <a
                href={wa(messageFor(current.name))}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Get price sheet
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
              <a href={`tel:${PHONE}`} aria-label={`Call about the ${current.name}`} className={round}>
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a href={wa(messageFor(current.name))} target="_blank" rel="noreferrer" aria-label={`WhatsApp about the ${current.name}`} className={round}>
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-[86rem] items-center gap-2" role="group" aria-label="Choose a layout">
          {CHOICES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show the ${item.name}`}
              aria-current={i === active}
              onClick={() => advance(i)}
              className="flex h-11 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                className={cn(
                  "block h-1.5 overflow-hidden rounded-full bg-background/30 transition-all duration-500",
                  i === active ? "w-12" : "w-3",
                )}
              >
                {i === active ? <span key={item.id} ref={barRef} className="block h-full origin-left bg-primary" /> : null}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}