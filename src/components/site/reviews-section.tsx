import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Star } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";

/* Short summaries of resident reviews, written in our own words. */
type Review = { name: string; initials: string; role: string; rating: number; text: string };

const reviews: Review[] = [
  {
    name: "Madhavi S.",
    initials: "MS",
    role: "Owner",
    rating: 5,
    text: "Rates the location highly, with the metro, shops and schools close by. Likes the parking, security, lifts, gym, pool and clubhouse.",
  },
  {
    name: "Pramod P.",
    initials: "PP",
    role: "Owner",
    rating: 5,
    text: "Impressed by the finish: wooden flooring, walls, RCC structure and fittings. Calls the construction “commendable”.",
  },
  {
    name: "Resident",
    initials: "R",
    role: "Resident",
    rating: 4.7,
    text: "Finds the community cooperative and friendly, with security handled well through CCTV and guards.",
  },
  {
    name: "Tvesa B.",
    initials: "TB",
    role: "Owner",
    rating: 5,
    text: "Lists the gym, pool, courts, cafe, clubhouse and party hall as highlights, and finds the safety system impressive.",
  },
  {
    name: "Pathik K.",
    initials: "PK",
    role: "Tenant",
    rating: 4.5,
    text: "Rented here and found the apartments up to date and immaculate, with first-rate facilities and helpful staff.",
  },
  {
    name: "Anish L.",
    initials: "AL",
    role: "Owner",
    rating: 5,
    text: "Enjoys the greenery, the sewage treatment plant and the jogging area, and describes an eco-friendly way of living.",
  },
  {
    name: "Resident",
    initials: "R",
    role: "Resident",
    rating: 4,
    text: "A gated society with the amenities you need, very good construction, friendly neighbours and a shop inside.",
  },
  {
    name: "Shadab K.",
    initials: "SK",
    role: "Owner",
    rating: 4.2,
    text: "Likes the cleanliness, very good construction, gym and club area. Flags water quality in the washrooms and the cost of power backup.",
  },
];

const LOVED = ["Greenery and open space", "Construction quality", "Clubhouse and pool", "Security", "Clean common areas"];
const FLAGGED = ["Power backup cost", "Water quality in washrooms", "Distance to metro"];

/* the strip is shown twice so it can loop without a jump */
const strip = [...reviews, ...reviews];
const SPEED = 42; // pixels per second

const control =
  "grid size-11 place-items-center rounded-full border border-foreground/20 bg-background transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const edgeFade = "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)";

export function ReviewsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [playing, setPlaying] = useState(true);

  /* all motion state lives here so the ticker never causes a re-render */
  const motion = useRef({ auto: 0, nudge: 0, target: 0, speed: 1, loop: 0 });
  const playingRef = useRef(true);
  const hoverRef = useRef(false);
  const visibleRef = useRef(true);
  const dragRef = useRef<{ x: number; base: number } | null>(null);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Endless loop ---------- */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const m = motion.current;
    const cards = track.querySelectorAll<HTMLElement>("[data-review-card]");
    const half = cards.length / 2;
    const reduce = reduced();

    const measure = () => {
      m.loop = cards[half].offsetLeft - cards[0].offsetLeft;
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);

    const watch = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    watch.observe(track);

    const tick = (_time: number, delta: number) => {
      if (!m.loop || !visibleRef.current) return;
      const goal = !reduce && playingRef.current && !hoverRef.current && !dragRef.current ? 1 : 0;
      m.speed += (goal - m.speed) * Math.min(1, delta / 220);
      m.auto += (SPEED * m.speed * delta) / 1000;
      const x = (((m.auto + m.nudge) % m.loop) + m.loop) % m.loop;
      track.style.transform = `translate3d(${-x}px,0,0)`;
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      resize.disconnect();
      watch.disconnect();
    };
  }, []);

  /* ---------- Controls ---------- */
  const step = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>("[data-review-card]");
    if (!track || !card) return;
    const m = motion.current;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    m.target += direction * (card.offsetWidth + gap);
    gsap.to(m, { nudge: m.target, duration: reduced() ? 0 : 0.9, ease: "power3.out", overwrite: true });
  };

  const togglePlay = () => {
    playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
  };

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const m = motion.current;
    gsap.killTweensOf(m);
    m.target = m.nudge;
    dragRef.current = { x: event.clientX, base: m.nudge };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const m = motion.current;
    m.nudge = drag.base - (event.clientX - drag.x);
    m.target = m.nudge;
  };
  const onUp = () => {
    dragRef.current = null;
  };

  const goToForm = (event: MouseEvent<HTMLAnchorElement>) => {
    const form = document.getElementById("hero-form");
    if (!form) return;
    event.preventDefault();
    const smooth = !reduced();
    form.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
    window.setTimeout(() => form.querySelector<HTMLInputElement>("input[name='name']")?.focus({ preventScroll: true }), smooth ? 500 : 0);
  };

  /* ---------- Entrance animation ---------- */
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = { trigger: "[data-reviews-intro]", start: "top 85%", once: true };
      const track = { trigger: "[data-reviews-track]", start: "top 90%", once: true };

      gsap.from("[data-heading-word]", { yPercent: 125, duration: 1, stagger: 0.08, ease: "power4.out", scrollTrigger: { ...intro } });
      gsap.from("[data-reviews-fade]", { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { ...intro } });

      /* the rule above each review draws across, then the text rises in */
      gsap.from("[data-review-rule]", { scaleX: 0, transformOrigin: "left center", duration: 1.1, stagger: 0.08, ease: "power3.inOut", scrollTrigger: { ...track } });
      gsap.from("[data-review-body]", { y: 28, autoAlpha: 0, filter: "blur(8px)", duration: 0.9, stagger: 0.08, delay: 0.25, ease: "power3.out", clearProps: "all", scrollTrigger: { ...track } });
      gsap.from("[data-reviews-after]", {
        y: 18,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-reviews-after]", start: "top 92%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="overflow-x-clip bg-secondary px-4 py-14 font-['Open_Sans',sans-serif] [--gutter:1rem] sm:px-8 sm:[--gutter:2rem] md:py-20 lg:px-14 lg:[--gutter:3.5rem]"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Header ---------- */}
        <div data-reviews-intro>
          <p data-reviews-fade className="text-base text-muted-foreground">
            (Residents)
          </p>
          <h2 className="mt-4 text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl xl:text-6xl">
            {["What residents say", "about living here."].map((line) => (
              <span key={line} className="-mb-[0.15em] block overflow-hidden pb-[0.15em]">
                <span data-heading-word className="block">
                  {line}
                </span>
              </span>
            ))}
          </h2>
        </div>
      </div>

      {/* ---------- Endless strip: full width, fades at both edges ---------- */}
      <div className="mt-10 md:mt-14">
        <div
          data-reviews-track
          role="region"
          aria-roledescription="carousel"
          aria-label="Resident reviews"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") hoverRef.current = true;
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") hoverRef.current = false;
            onUp();
          }}
          style={{ maskImage: edgeFade, WebkitMaskImage: edgeFade }}
          className="relative left-1/2 -ml-[50vw] w-screen cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
        >
          {/* first card lines up with the heading above */}
          <ul
            ref={trackRef}
            className="flex w-max gap-4 pl-[max(var(--gutter),calc((100vw-80rem)/2))] will-change-transform sm:gap-6 lg:gap-8"
          >
            {strip.map((review, index) => (
              <li
                key={`${review.name}-${index}`}
                data-review-card
                aria-hidden={index >= reviews.length ? true : undefined}
                className="flex w-[78vw] max-w-[22rem] flex-none flex-col sm:w-[22rem] lg:w-[26rem] lg:max-w-none"
              >
                <div data-review-rule aria-hidden="true" className="h-0.5 origin-left bg-foreground" />
                <article data-review-body className="flex flex-1 flex-col justify-between gap-8 pt-5 sm:pt-6">
                  <p className="text-lg font-normal leading-snug tracking-[-0.015em] sm:text-xl">{review.text}</p>
                  <footer className="flex items-center gap-3">
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-sm font-semibold">
                      {review.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 text-base leading-tight">
                        {review.name}
                        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                          <Star aria-hidden="true" className="size-3.5 fill-foreground text-foreground" />
                          <span className="sr-only">Rated</span>
                          {review.rating.toFixed(1)}
                          <span className="sr-only"> out of 5</span>
                        </span>
                      </p>
                      {review.role !== review.name ? <p className="mt-0.5 text-xs text-muted-foreground">{review.role}</p> : null}
                    </div>
                  </footer>
                </article>
              </li>
            ))}
          </ul>
        </div>

        {/* controls sit on their own row, never over a card */}
        <div data-reviews-after className="mx-auto mt-6 flex max-w-7xl items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            <span className="hidden sm:inline">Hover or press pause to stop, drag to browse.</span>
            <span className="sm:hidden">Drag to browse</span>
          </p>
          <div className="flex gap-2">
            <button type="button" aria-label={playing ? "Pause auto-scroll" : "Play auto-scroll"} onClick={togglePlay} className={control}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            </button>
            <button type="button" aria-label="Previous review" onClick={() => step(-1)} className={control}>
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button type="button" aria-label="Next review" onClick={() => step(1)} className={control}>
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        {/* ---------- What comes up most ---------- */}
        <div className="mt-10 grid gap-8 border-t-2 border-foreground pt-6 md:mt-14 md:grid-cols-2 md:gap-12">
          <div data-reviews-after>
            <p className="text-base">Residents mention most</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {LOVED.map((item) => (
                <li key={item} className="rounded-full bg-background px-3.5 py-1.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div data-reviews-after>
            <p className="text-base">Also worth asking about</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {FLAGGED.map((item) => (
                <li key={item} className="rounded-full border border-foreground/20 px-3.5 py-1.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div data-reviews-after className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
            Summaries of resident reviews of TARC Maceo, written in our own words.
          </p>
          <a
            href="#hero-form"
            onClick={goToForm}
            className="group inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-6 text-sm font-semibold text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
          >
            Book a site visit
            <span className="grid size-9 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}