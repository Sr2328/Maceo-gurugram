import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, MapPin } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref } from "@/lib/maceo-content";
import { cn } from "@/lib/utils";
import { MaskedWords } from "./masked-words";
import { PillCta } from "./pill-cta";

/* ---------- Content (kept here on purpose) ----------
   Sources: the developer's page (tarc.in/tarc-maceo) for the routes, and the NoBroker, Housing.com
   and Square Yards listings for distances. Portals disagree by a few hundred metres and use
   different routes, so every distance is approximate. Where no distance was found
   (KMP, Multi-Utility Corridor) the card says "Easy access" instead of inventing one. */
type Place = { name: string; kind: string; distance: string; km?: number };

const routes: Place[] = [
  { name: "NH-8", kind: "National highway", distance: "~7 km" },
  { name: "KMP Expressway", kind: "Expressway", distance: "Easy access" },
  { name: "Dwarka Expressway", kind: "Expressway", distance: "5–6 km" },
  { name: "Multi-Utility Corridor", kind: "Urban corridor", distance: "Easy access" },
  { name: "IMT Manesar", kind: "Business hub", distance: "~5 km" },
  { name: "IGI Airport", kind: "Airport · about 45 min", distance: "34 km" },
];

const schools: Place[] = [
  { name: "Guru Dronacharya Sr. Sec. School", kind: "School", distance: "1 km", km: 1 },
  { name: "Rao Bharat Singh International School", kind: "School", distance: "1.8 km", km: 1.8 },
  { name: "RPS International School", kind: "School", distance: "2.8 km", km: 2.8 },
  { name: "St. Xavier’s High School", kind: "School", distance: "2.9 km", km: 2.9 },
  { name: "Delhi Public School, Sector 84", kind: "School", distance: "4 km", km: 4 },
  { name: "Euro International School, Sector 84", kind: "School", distance: "4.5 km", km: 4.5 },
];

const hospitals: Place[] = [
  { name: "Silver Streak Multi Speciality Hospital", kind: "Hospital", distance: "~1.2 km", km: 1.2 },
  { name: "Aarvy Healthcare", kind: "Hospital", distance: "2.6 km", km: 2.6 },
  { name: "Miracles Apollo Cradle, Sector 82", kind: "Hospital", distance: "3.4 km", km: 3.4 },
  { name: "Genesis Hospital", kind: "Hospital", distance: "3.8 km", km: 3.8 },
  { name: "Medeor Hospital, Manesar", kind: "Hospital", distance: "3.9 km", km: 3.9 },
];

type Row = {
  tab: string;
  title: string;
  text: string;
  badge: string;
  stat: { value: number; label: string };
  places: Place[];
  mapQuery: string;
  zoom: number;
  mapLabel: string;
};

const rows: Row[] = [
  {
    tab: "Roads",
    title: "Highways & connectivity",
    text: "Easy access to NH-8, the KMP and Dwarka Expressways and the Multi-Utility Corridor, with Manesar’s business hub close by.",
    badge: "Key route",
    stat: { value: 4, label: "major routes within easy reach" },
    places: routes,
    mapQuery: "TARC Maceo, Sector 91, Gurugram",
    zoom: 12,
    mapLabel: "TARC Maceo and the roads around it",
  },
  {
    tab: "Schools",
    title: "Schools",
    text: "A mix of local and international schools sits within a few kilometres, so the school run stays short.",
    badge: "Nearest",
    stat: { value: schools.filter((place) => (place.km ?? 99) <= 5).length, label: "schools within 5 km" },
    places: schools,
    mapQuery: "schools near TARC Maceo, Sector 91, Gurugram",
    zoom: 14,
    mapLabel: "Schools near TARC Maceo",
  },
  {
    tab: "Hospitals",
    title: "Hospitals",
    text: "A multi-speciality hospital is just over a kilometre away, with more care options a short drive further.",
    badge: "Nearest",
    stat: { value: hospitals.filter((place) => (place.km ?? 99) <= 4).length, label: "hospitals within 4 km" },
    places: hospitals,
    mapQuery: "hospitals near TARC Maceo, Sector 91, Gurugram",
    zoom: 14,
    mapLabel: "Hospitals near TARC Maceo",
  },
];

const AUTOPLAY_SECONDS = 6;

const directionsHref =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent("TARC Maceo, Sector 91, Gurugram");
const openMapHref =
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("TARC Maceo, Sector 91, Gurugram");

export function LocationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const progress = useRef<gsap.core.Tween | null>(null);
  const activeRef = useRef(0);
  const changing = useRef(false);
  const shown = useRef(0);
  const mapShown = useRef(0);
  const fadeFallback = useRef<number | undefined>(undefined);

  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [loadMap, setLoadMap] = useState(false);
  const [motionOk, setMotionOk] = useState(false);

  activeRef.current = active;
  const current = rows[active];
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(current.mapQuery)}&z=${current.zoom}&output=embed`;

  /* Reduced-motion preference */
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotionOk(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /* Load the map when the section is near the screen; track when the card is really visible */
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card) return;

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadMap(true);
          loader.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    loader.observe(section);

    const visible = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    visible.observe(card);

    return () => {
      loader.disconnect();
      visible.disconnect();
    };
  }, []);

  /* Switch category: old info slides out, then the new info animates in (see the effect below) */
  const changeTo = (index: number, byUser: boolean) => {
    if (byUser) setAutoplay(false);
    if (index === activeRef.current || changing.current) return;

    const el = contentRef.current;
    if (!motionOk || !el) {
      setActive(index);
      return;
    }

    changing.current = true;
    gsap.to(el, {
      autoAlpha: 0,
      y: -10,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => setActive(index),
    });
  };

  /* New info animates in after every change */
  useEffect(() => {
    if (shown.current === active) return;
    shown.current = active;

    const el = contentRef.current;
    if (!el || !motionOk) {
      changing.current = false;
      return;
    }

    const pick = gsap.utils.selector(el);
    gsap.set(el, { autoAlpha: 1, y: 0 });

    gsap
      .timeline({ onComplete: () => void (changing.current = false) })
      .from(pick("[data-loc-head] > *"), { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", clearProps: "all" }, 0)
      .from(
        pick("[data-loc-place]"),
        { y: 22, autoAlpha: 0, scale: 0.96, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "all" },
        0.1,
      );

    const counter = pick("[data-loc-count]")[0] as HTMLElement | undefined;
    if (counter) {
      const state = { value: 0 };
      const target = rows[active].stat.value;
      counter.textContent = "0";
      gsap.to(state, {
        value: target,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          counter.textContent = String(Math.round(state.value));
        },
      });
    }
  }, [active, motionOk]);

  /* Auto-advance every few seconds, with a thin progress bar on the active row.
     Stops for good once the visitor picks a category themselves. */
  useEffect(() => {
    progress.current?.kill();
    barRefs.current.forEach((bar) => bar && gsap.set(bar, { scaleX: 0 }));
    if (!autoplay || !motionOk) return;

    const bar = barRefs.current[active];
    if (!bar) return;

    const tween = gsap.fromTo(
      bar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AUTOPLAY_SECONDS,
        ease: "none",
        paused: true,
        onComplete: () => changeTo((activeRef.current + 1) % rows.length, false),
      },
    );
    progress.current = tween;

    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, autoplay, motionOk]);

  /* Pause while hovered, focused, or off screen */
  useEffect(() => {
    progress.current?.paused(!inView || paused);
  }, [inView, paused, active, autoplay, motionOk]);

  /* Fade the map when its category changes (falls back to visible if "load" never fires) */
  useEffect(() => {
    if (mapShown.current === active) return;
    mapShown.current = active;
    const el = iframeRef.current;
    if (!el) return;
    gsap.set(el, { opacity: 0 });
    window.clearTimeout(fadeFallback.current);
    fadeFallback.current = window.setTimeout(() => gsap.to(el, { opacity: 1, duration: 0.6 }), 2500);
    return () => window.clearTimeout(fadeFallback.current);
  }, [active]);

  /* First-view entrance */
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-loc-intro]", start: "top 85%", once: true },
      });
      gsap.from("[data-loc-fade]", {
        autoAlpha: 0,
        y: 16,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-loc-intro]", start: "top 85%", once: true },
      });

      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: "[data-loc-card]", start: "top 85%", once: true },
        })
        .from("[data-loc-card]", { y: 48, autoAlpha: 0, duration: 0.9, clearProps: "all" }, 0)
        .from("[data-loc-tab]", { x: -24, autoAlpha: 0, duration: 0.6, stagger: 0.1, clearProps: "all" }, 0.25)
        .from("[data-loc-head] > *", { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08, clearProps: "all" }, 0.35)
        .from("[data-loc-place]", { y: 22, autoAlpha: 0, scale: 0.96, duration: 0.6, stagger: 0.06, clearProps: "all" }, 0.45);

      const counter = section.querySelector<HTMLElement>("[data-loc-count]");
      if (counter) {
        const state = { value: 0 };
        counter.textContent = "0";
        gsap.to(state, {
          value: rows[0].stat.value,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: "[data-loc-card]", start: "top 85%", once: true },
          onUpdate: () => {
            counter.textContent = String(Math.round(state.value));
          },
        });
      }

      gsap.fromTo(
        "[data-loc-map]",
        { clipPath: "inset(100% 0% 0% 0% round 2rem)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 2rem)",
          duration: 1.2,
          ease: "power4.inOut",
          clearProps: "clipPath",
          scrollTrigger: { trigger: "[data-loc-map]", start: "top 88%", once: true },
        },
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="location"
      ref={sectionRef}
      className="overflow-x-clip bg-foreground px-5 py-14 text-background sm:px-8 md:py-20 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Header ---------- */}
        <div data-loc-intro className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              data-loc-fade
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-background/20 px-3.5 py-1.5 text-xs font-medium text-background/70"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              Location
            </p>
            <h2 className="max-w-2xl text-3xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-4xl xl:text-5xl">
              <MaskedWords text="Close to the roads, schools and hospitals you rely on." highlight={["roads"]} />
            </h2>
            <p data-loc-fade className="mt-4 max-w-xl text-base leading-relaxed text-background/70">
              Sector 91, New Gurugram. Three things decide how a location feels day to day: how fast you
              can get out, where the children study, and how close care is.
            </p>
          </div>

          <div data-loc-fade className="flex flex-wrap items-center gap-3">
            <PillCta href={bookingHref} variant="primary" className="h-12 px-6 text-[0.95rem]">
              Book a site visit
            </PillCta>
            <PillCta href={directionsHref} variant="glass" className="h-12 px-6 text-[0.95rem]">
              Get directions
            </PillCta>
          </div>
        </div>

        {/* ---------- 70% info card + 30% map ---------- */}
        <div className="mt-8 grid gap-4 md:mt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-5">
          {/* Info card: theme colour panel + white panel */}
          <div
            ref={cardRef}
            data-loc-card
            onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="flex flex-col overflow-hidden rounded-[2rem] shadow-[0_30px_70px_-30px_rgb(0_0_0/0.8)] lg:min-h-[25rem] lg:flex-row"
          >
            {/* Numbered selector (theme colour) */}
            <div className="bg-primary p-3 text-primary-foreground sm:p-4 lg:w-[17.5rem] lg:shrink-0 lg:p-5">
              <p className="mb-3 hidden text-xs font-medium text-primary-foreground/75 lg:block">
                What decides a location
              </p>
              <div
                role="tablist"
                aria-label="Choose a category"
                className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-2.5"
              >
                {rows.map((row, index) => {
                  const isActive = active === index;
                  return (
                    <button
                      key={row.tab}
                      type="button"
                      role="tab"
                      id={`loc-tab-${index}`}
                      aria-selected={isActive}
                      aria-controls="loc-panel"
                      data-loc-tab
                      onClick={() => changeTo(index, true)}
                      className={cn(
                        "relative flex min-h-14 flex-col items-start justify-center gap-0.5 overflow-hidden rounded-2xl px-3.5 py-3 text-left transition-[background-color,color,box-shadow] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground sm:px-4 lg:min-h-[5.5rem]",
                        isActive
                          ? "bg-background text-foreground shadow-[0_14px_30px_-14px_rgb(0_0_0/0.5)]"
                          : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "text-xl font-semibold leading-none tracking-[-0.03em] transition-colors duration-500 sm:text-2xl",
                            isActive ? "text-primary" : "text-primary-foreground/60",
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-semibold leading-tight sm:text-base">
                          <span className="lg:hidden">{row.tab}</span>
                          <span className="hidden lg:inline">{row.title}</span>
                        </span>
                      </span>
                      <span
                        className={cn(
                          "hidden pl-[2.1rem] text-xs leading-snug lg:block",
                          isActive ? "text-muted-foreground" : "text-primary-foreground/60",
                        )}
                      >
                        {row.stat.value} · {row.stat.label}
                      </span>

                      {autoplay && isActive ? (
                        <span aria-hidden="true" className="absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-primary/20">
                          <span
                            ref={(node) => {
                              barRefs.current[index] = node;
                            }}
                            className="block h-full origin-left rounded-full bg-primary"
                            style={{ transform: "scaleX(0)" }}
                          />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Details (white) */}
            <div
              id="loc-panel"
              role="tabpanel"
              aria-labelledby={`loc-tab-${active}`}
              className="min-w-0 flex-1 bg-background p-5 text-foreground sm:p-7"
            >
              <div ref={contentRef} className="flex h-full flex-col">
                <div data-loc-head className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <div className="max-w-md">
                    <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{current.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{current.text}</p>
                  </div>
                  <p className="flex items-center gap-2.5">
                    <span
                      data-loc-count
                      data-value={current.stat.value}
                      className="text-5xl font-semibold leading-none tracking-[-0.04em] text-primary"
                    >
                      {current.stat.value}
                    </span>
                    <span className="max-w-[7rem] text-xs font-medium leading-tight text-muted-foreground">
                      {current.stat.label}
                    </span>
                  </p>
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Approx. distances from TARC Maceo
                </p>

                <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">
                  {current.places.map((place, index) => (
                    <li
                      key={place.name}
                      data-loc-place
                      className="flex items-start gap-3 border-b border-border py-3"
                    >
                      <span aria-hidden="true" className="mt-[0.5rem] size-1.5 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1">
                        {index === 0 ? (
                          <span className="block text-[0.65rem] font-semibold uppercase tracking-wider text-primary">
                            {current.badge}
                          </span>
                        ) : null}
                        <p className="text-sm font-medium leading-snug">{place.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{place.kind}</p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary">
                        {place.distance}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Map */}
          <div
            data-loc-map
            className="relative h-72 overflow-hidden rounded-[2rem] border border-background/15 bg-background/5 lg:h-auto"
          >
            {loadMap ? (
              <iframe
                ref={iframeRef}
                title={`Map: ${current.mapLabel}`}
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={(event) => {
                  window.clearTimeout(fadeFallback.current);
                  gsap.to(event.currentTarget, { opacity: 1, duration: 0.7, ease: "power2.out" });
                }}
                className="absolute inset-0 size-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.95)]"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-background/40">
                <MapPin aria-hidden="true" className="size-10" />
              </div>
            )}

            <div
              aria-live="polite"
              className="pointer-events-none absolute left-3 top-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full border border-background/20 bg-foreground/80 px-3 py-1.5 text-xs font-medium text-background backdrop-blur-md"
            >
              <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">{current.mapLabel}</span>
            </div>

            <a
              href={openMapHref}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-3 right-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-background px-4 text-sm font-semibold text-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open in Maps
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}