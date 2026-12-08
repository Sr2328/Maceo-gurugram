import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Star } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { MaskedWords } from "./masked-words";

/* ---------- Content (kept here on purpose) ----------
   Every review below is a real public review of TARC Maceo (listed there as "Anant Raj Maceo").
   The text is a short summary in our own words, not a copy; the only quoted word is the reviewer's.
   Nothing is invented: names are first name + initial exactly as each portal shows them, and the
   99acres entries are unnamed on the page, so they are labelled "Resident".
   Ratings were read on 8 Dec 2026 and change over time.
   Where they come from (not linked on the page, on purpose):
   - Housing.com  https://housing.com/in/buy/projects/page/3924-anant-maceo-by-anant-raj-limited-in-sector-91
   - Square Yards https://www.squareyards.com/reviews/project/anant-raj-maceo/153
   - 99acres      https://www.99acres.com/tarc-maceo-reviews-ratings-sector-91-gurgaon-npxid-r7810 */
type Platform = "Housing.com" | "Square Yards" | "99acres";

const SOURCES: Record<Platform, { rating: number; count: number }> = {
  "Housing.com": { rating: 4.3, count: 15 },
  "Square Yards": { rating: 4.6, count: 8 },
  "99acres": { rating: 4.0, count: 8 },
};

type Review = { name: string; initials: string; role: string; platform: Platform; rating: number; text: string };

const reviews: Review[] = [
  {
    name: "Madhavi S.",
    initials: "MS",
    role: "Owner",
    platform: "Housing.com",
    rating: 5,
    text: "Rates the location highly, with the metro, shops and schools close by. Likes the parking, security and lifts, and the gym, pool and clubhouse. Reports no issues so far.",
  },
  {
    name: "Pramod P.",
    initials: "PP",
    role: "Owner",
    platform: "Square Yards",
    rating: 5,
    text: "Impressed by the finish: wooden flooring, walls, RCC structure and fittings. Calls the construction “commendable”.",
  },
  {
    name: "Resident",
    initials: "99",
    role: "Resident",
    platform: "99acres",
    rating: 4.7,
    text: "Finds the community cooperative and friendly, with security handled well through CCTV and guards. The one complaint is hard water in the washrooms.",
  },
  {
    name: "Tvesa B.",
    initials: "TB",
    role: "Owner",
    platform: "Square Yards",
    rating: 5,
    text: "Lists the gym, pool, courts, cafe, clubhouse and party hall as highlights, finds the safety system impressive and has malls close by.",
  },
  {
    name: "Pathik K.",
    initials: "PK",
    role: "Tenant",
    platform: "Housing.com",
    rating: 4.5,
    text: "Rented here and found the apartments up to date and immaculate, with first-rate facilities and helpful staff.",
  },
  {
    name: "Anish L.",
    initials: "AL",
    role: "Owner",
    platform: "Square Yards",
    rating: 5,
    text: "Enjoys the greenery, the sewage treatment plant and the jogging area, and describes an eco-friendly way of living.",
  },
  {
    name: "Resident",
    initials: "99",
    role: "Resident",
    platform: "99acres",
    rating: 4,
    text: "A gated society with the amenities you need, construction that is very good for the price, friendly neighbours and a shop inside. The waterfront is the project’s standout.",
  },
  {
    name: "Shadab K.",
    initials: "SK",
    role: "Owner",
    platform: "Housing.com",
    rating: 4.2,
    text: "Likes the cleanliness, very good construction, gym and club area. Flags water quality in the washrooms and the cost of power backup.",
  },
];

/* What came up most often across the three portals */
const LOVED = ["Greenery and open space", "Construction quality", "Clubhouse and pool", "Security", "Clean, well kept common areas"];
const FLAGGED = ["Power backup cost and power cuts", "Water quality in washrooms", "Distance to metro and public transport"];

const asOf = "8 Dec 2026";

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
      m.speed += (goal - m.speed) * Math.min(1, delta / 220); // ease to a stop and back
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
      const intro = { trigger: "[data-reviews-intro]", start: "top 82%", once: true } as const;

      gsap.from("[data-heading-word]", { yPercent: 115, duration: 1, stagger: 0.08, ease: "power4.out", scrollTrigger: intro });
      gsap.from("[data-reviews-fade]", { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: intro });

      /* rating numbers count up */
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
      counters.forEach((el) => {
        const end = Number(el.dataset.count);
        const state = { value: 0 };
        gsap.to(state, {
          value: end,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = state.value.toFixed(1);
          },
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      /* the rule above each review draws across, then the text rises in */
      const track = { trigger: "[data-reviews-track]", start: "top 90%", once: true } as const;
      gsap.from("[data-review-rule]", { scaleX: 0, transformOrigin: "left center", duration: 1.1, stagger: 0.08, ease: "power3.inOut", scrollTrigger: track });
      gsap.from("[data-review-body]", { y: 28, autoAlpha: 0, duration: 0.9, stagger: 0.08, delay: 0.25, ease: "power3.out", clearProps: "all", scrollTrigger: track });
      gsap.from("[data-reviews-after]", {
        y: 18,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-reviews-after]", start: "top 92%", once: true },
      });

      return () => {
        counters.forEach((el) => {
          el.textContent = Number(el.dataset.count).toFixed(1);
        });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="reviews" ref={sectionRef} className="overflow-x-clip bg-secondary px-5 py-16 sm:px-8 md:py-24 lg:px-14">
      <div className="mx-auto max-w-[96rem]">
        {/* ---------- Header: label + heading left, portal ratings right ---------- */}
        <div data-reviews-intro className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <div className="min-w-0">
            <p data-reviews-fade className="text-sm text-muted-foreground">
              (Residents)
            </p>
            <h2 className="mt-5 max-w-[14ch] text-4xl font-normal leading-[1.02] tracking-[-0.045em] sm:text-5xl xl:text-7xl">
              <MaskedWords text="What residents say about living here." highlight={["living"]} />
            </h2>
          </div>

          <ul data-reviews-fade className="grid grid-cols-3 gap-4 sm:gap-8" aria-label="Ratings on property portals">
            {(Object.keys(SOURCES) as Platform[]).map((platform) => {
              const { rating, count } = SOURCES[platform];
              return (
                <li key={platform} className="min-w-0 border-t-2 border-foreground pt-3">
                  <p className="flex items-baseline gap-1">
                    <span data-count={rating} className="text-3xl font-normal tracking-[-0.04em] tabular-nums sm:text-5xl">
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground sm:text-sm">/5</span>
                  </p>
                  <p className="mt-1 text-xs font-medium sm:text-sm">{platform}</p>
                  <p className="text-xs text-muted-foreground">{count} reviews</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* ---------- Endless strip: full width, fades out at both edges ---------- */}
      <div className="mt-12 md:mt-16">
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
          <ul ref={trackRef} className="flex w-max gap-4 pl-5 will-change-transform sm:gap-6 sm:pl-8 lg:gap-8 lg:pl-14">
            {strip.map((review, index) => (
              <li
                key={`${review.platform}-${index}`}
                data-review-card
                aria-hidden={index >= reviews.length ? true : undefined}
                className="flex w-[78vw] max-w-[22rem] flex-none flex-col sm:w-[22rem] lg:w-[26rem] xl:w-[28rem] xl:max-w-none"
              >
                <div data-review-rule aria-hidden="true" className="h-0.5 origin-left bg-foreground" />
                <article data-review-body className="flex flex-1 flex-col justify-between gap-8 pt-6 sm:pt-8">
                  <p className="text-lg font-normal leading-snug tracking-tight sm:text-xl">{review.text}</p>
                  <footer className="flex items-center gap-3">
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-sm font-semibold">
                      {review.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 text-base font-medium leading-tight">
                        {review.name}
                        <span className="inline-flex items-center gap-1 text-sm font-normal text-muted-foreground">
                          <Star aria-hidden="true" className="size-3.5 fill-primary text-primary" />
                          <span className="sr-only">Rated</span>
                          {review.rating.toFixed(1)}
                          <span className="sr-only"> out of 5</span>
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {review.role} · {review.platform}
                      </p>
                    </div>
                  </footer>
                </article>
              </li>
            ))}
          </ul>
        </div>

        {/* controls: sit on their own row under the strip, never over a card */}
        <div data-reviews-after className="mx-auto mt-8 flex max-w-[96rem] items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            <span className="hidden sm:inline">Moves on its own. Hover or press pause to stop, drag to browse.</span>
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

      <div className="mx-auto max-w-[96rem]">
        {/* ---------- What comes up most, good and not so good ---------- */}
        <div className="mt-14 grid gap-8 border-t border-foreground/15 pt-8 md:grid-cols-2 md:gap-12 lg:mt-20">
          <div data-reviews-after>
            <p className="text-sm font-semibold">Residents mention most</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {LOVED.map((item) => (
                <li key={item} className="rounded-full bg-background px-3.5 py-1.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div data-reviews-after>
            <p className="text-sm font-semibold">Also worth asking about</p>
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
          <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
            Summaries of public reviews of TARC Maceo (listed as Anant Raj Maceo) on Housing.com, Square Yards and 99acres, written in our own words.
            Ratings were read on {asOf} and change over time.
          </p>
          <a
            href="#hero-form"
            onClick={goToForm}
            className="group inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-full bg-foreground p-1.5 pl-6 text-sm font-semibold text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:justify-start"
          >
            See it for yourself, book a visit
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-colors group-hover:bg-background group-hover:text-primary">
              <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}