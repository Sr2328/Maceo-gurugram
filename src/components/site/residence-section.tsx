import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All content lives in this file. Put photos in /public/images/maceo/.
   Missing photos fall back to a coral-to-black tile.
------------------------------------------------------------------- */
const PHONE = "+917838544277";
const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;

const LABEL = "(Residences)";
const HEADING = "Homes sized for how you live";
const INTRO =
  "From two-bedroom homes to a penthouse, every layout sits inside one landscaped campus with 80% open space. Sizes are indicative, so ask us for the latest plans and price sheet.";
const STATS = [
  { value: "5", label: "layouts" },
  { value: "788", label: "homes" },
  { value: "Ready", label: "to move" },
];
const ROTATE_SECONDS = 3; // how long each residence stays in the big card

const RESIDENCES = [
  {
    id: "2-bhk",
    name: "2 BHK",
    area: "1,310 – 1,404 sq ft",
    desc: "Open living and dining, a good fit for small families and first homes in Gurugram.",
    image: "/2BHK.png",
  },
  {
    id: "3-bhk",
    name: "3 BHK",
    area: "1,862 – 2,320 sq ft",
    desc: "Larger living areas with garden or pond views and room for a family lounge.",
    image: "/images/maceo/residence-3bhk.jpg",
  },
  {
    id: "3-bhk-study-servant",
    name: "3 BHK + Study + Servant",
    area: "Size on request",
    desc: "Three bedrooms plus a study and a servant room, made for working from home and extended families.",
    image: "/images/maceo/residence-3bhk-study.jpg",
  },
  {
    id: "4-bhk-servant",
    name: "4 BHK + Servant",
    area: "Size on request",
    desc: "Our most spacious regular layout, with four bedrooms and a servant room for joint families.",
    image: "/images/maceo/residence-4bhk.jpg",
  },
  {
    id: "penthouse",
    name: "Penthouse",
    area: "Size on request",
    desc: "The crown residence at Maceo, set high above the campus. Plans and availability are shared on request.",
    image: "/images/maceo/residence-penthouse.jpg",
  },
];

/* ------------------------------------------------------------------ */

const N = RESIDENCES.length;
const baseOrder = RESIDENCES.map((_, i) => i);
const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};
const messageFor = (name: string) =>
  `Hello, please share the price and availability for the ${name} at TARC Maceo, Sector 91.`;

function MaskedWords({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] align-bottom">
            <span data-heading-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/* Call, WhatsApp and price-sheet actions, styled for use on top of a photo */
function ActionRow({ name, tabbable }: { name: string; tabbable: boolean }) {
  const tab = tabbable ? 0 : -1;
  const round =
    "grid size-11 shrink-0 place-items-center rounded-full border border-background/40 text-background transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={wa(messageFor(name))}
        target="_blank"
        rel="noreferrer"
        tabIndex={tab}
        className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Get price sheet
        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
      </a>
      <a href={`tel:${PHONE}`} tabIndex={tab} aria-label={`Call about the ${name}`} className={round}>
        <Phone aria-hidden="true" className="size-4" />
      </a>
      <a href={wa(messageFor(name))} target="_blank" rel="noreferrer" tabIndex={tab} aria-label={`WhatsApp about the ${name}`} className={round}>
        <MessageCircle aria-hidden="true" className="size-4" />
      </a>
    </div>
  );
}

export function ResidencesSection() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLUListElement | null>(null);
  const segRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const bigRef = useRef(0);
  const [order, setOrder] = useState<number[]>(baseOrder); // order[0] is the big card
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const big = order[0];
  bigRef.current = big;

  /* Make `index` the big card; the rest follow in their natural order */
  const goTo = (index: number) => {
    if (bigRef.current === index || !gridRef.current) return;
    gsap.registerPlugin(Flip);
    flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-card]"));
    setOrder([...baseOrder.slice(index), ...baseOrder.slice(0, index)]);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  /* Smoothly move every card to its new slot (FLIP) */
  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    if (reducedMotion) return;
    gsap.registerPlugin(Flip);
    Flip.from(state, { duration: 1.05, ease: "power3.inOut", scale: false, nested: true, absolute: false, overwrite: "auto" });
  }, [order, reducedMotion]);

  /* Progress bar of the current residence; when it fills, the next one takes the big card */
  useIsoLayoutEffect(() => {
    segRefs.current.forEach((el, i) => {
      if (el) gsap.set(el, { scaleX: reducedMotion && i === big ? 1 : 0 });
    });
    tweenRef.current?.kill();
    tweenRef.current = null;
    const fill = segRefs.current[big];
    if (!fill || reducedMotion) return;
    tweenRef.current = gsap.to(fill, {
      scaleX: 1,
      duration: ROTATE_SECONDS,
      ease: "none",
      onComplete: () => goTo((bigRef.current + 1) % N),
    });
    return () => {
      tweenRef.current?.kill();
    };
  }, [big, reducedMotion]);

  useEffect(() => {
    tweenRef.current?.paused(paused || !inView);
  }, [paused, inView, big]);

  /* Scroll entrance */
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-label]", { autoAlpha: 0, y: 14, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: "[data-label]", start: "top 92%", once: true } });
      gsap.from("[data-heading-word]", {
        yPercent: 118,
        rotate: 3,
        autoAlpha: 0,
        transformOrigin: "0% 100%",
        duration: 1.25,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-heading]", start: "top 88%", once: true },
      });
      gsap.from("[data-intro] > *", {
        autoAlpha: 0,
        y: 26,
        duration: 1,
        stagger: 0.14,
        delay: 0.2,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-intro]", start: "top 90%", once: true },
      });
      gsap.from("[data-card]", {
        autoAlpha: 0,
        y: 56,
        duration: 1.1,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { trigger: "[data-grid]", start: "top 88%", once: true },
      });
      gsap.from("[data-seg]", {
        scaleX: 0,
        transformOrigin: "left",
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-progress]", start: "top 95%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="residences"
      ref={sectionRef}
      aria-labelledby="residences-heading"
      className="scroll-mt-20 bg-background px-5 py-20 sm:px-8 md:py-28 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Top: heading left, copy right, bottoms aligned ---------- */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-20">
          <div>
            <p data-label className="mb-5 text-sm text-muted-foreground">{LABEL}</p>
            <h2
              id="residences-heading"
              data-heading
              className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-5xl xl:text-6xl"
            >
              <MaskedWords text={HEADING} />
            </h2>
          </div>
          <div data-intro className="max-w-xl lg:justify-self-end">
            <p className="text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">{INTRO}</p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{stat.value}</dd>
                  <p aria-hidden="true" className="mt-0.5 text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* ---------- Bento: one big card + four small, they swap every few seconds ---------- */}
        <ul
          ref={gridRef}
          data-grid
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          className="mt-12 grid auto-rows-[10.5rem] grid-cols-2 gap-3 sm:auto-rows-[12.5rem] md:mt-16 md:gap-4 lg:auto-rows-[17rem] lg:grid-cols-4"
        >
          {RESIDENCES.map((item, i) => {
            const isBig = i === big;
            return (
              <li
                key={item.id}
                data-card
                style={{ order: order.indexOf(i) }}
                className={cn(isBig ? "col-span-2 row-span-2" : "col-span-1 row-span-1")}
              >
                <article
                  role={isBig ? undefined : "button"}
                  tabIndex={isBig ? undefined : 0}
                  aria-label={isBig ? undefined : `Show the ${item.name}`}
                  onClick={isBig ? undefined : () => goTo(i)}
                  onKeyDown={(e) => {
                    if (!isBig && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      goTo(i);
                    }
                  }}
                  className={cn(
                    "group relative isolate flex size-full flex-col justify-between overflow-hidden bg-gradient-to-br from-primary to-foreground text-background",
                    isBig ? "rounded-[1.75rem] md:rounded-[2rem]" : "cursor-pointer rounded-[1.25rem] md:rounded-[1.75rem]",
                  )}
                >
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    onLoad={refreshTriggers}
                    onError={hideBroken}
                    draggable={false}
                    className={cn(
                      "absolute inset-0 -z-10 size-full object-cover transition-transform duration-[1400ms] ease-out",
                      isBig ? "scale-100" : "scale-110 group-hover:scale-100",
                    )}
                  />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/10 to-foreground/10" />

                  <span className="m-3 w-fit rounded-full bg-foreground/55 px-3 py-1 text-xs font-medium backdrop-blur-md md:m-4">
                    {isBig ? "Ready to move" : item.area}
                  </span>

                  <div className="p-3 md:p-5">
                    {/* details only on the big card; absolute-free so they never fight the FLIP move */}
                    <div
                      aria-hidden={!isBig}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-700",
                        isBig ? "grid-rows-[1fr] opacity-100 delay-500" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-md text-sm leading-relaxed text-background/85 md:text-base">{item.desc}</p>
                        <div className="my-3 flex flex-wrap gap-2 text-xs font-medium">
                          <span className="rounded-md bg-background/20 px-2.5 py-1 backdrop-blur-sm">Price on request</span>
                          <span className="rounded-md bg-background/20 px-2.5 py-1 backdrop-blur-sm">{item.area}</span>
                        </div>
                        <ActionRow name={item.name} tabbable={isBig} />
                      </div>
                    </div>

                    <div className="mt-2 flex items-end justify-between gap-3">
                      <h3
                        className={cn(
                          "font-semibold leading-tight tracking-[-0.02em] transition-[font-size] duration-700",
                          isBig ? "text-2xl md:text-4xl" : "text-base md:text-xl",
                        )}
                      >
                        {item.name}
                      </h3>
                      {!isBig ? (
                        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground md:size-10">
                          <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
                        </span>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        {/* ---------- Progress: one segment per residence, the active one fills in 3 seconds ---------- */}
        <div data-progress className="mt-6 flex items-center gap-4">
          <p className="w-14 shrink-0 text-sm text-muted-foreground" aria-hidden="true">
            <span className="font-semibold text-foreground">0{big + 1}</span> / 0{N}
          </p>
          <div className="flex flex-1 gap-2" role="group" aria-label="Choose a residence">
            {RESIDENCES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show the ${item.name}`}
                aria-current={i === big}
                onClick={() => goTo(i)}
                className="group relative h-6 flex-1 focus-visible:outline-none"
              >
                <span data-seg className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-border">
                  <span
                    ref={(el) => {
                      segRefs.current[i] = el;
                    }}
                    className="absolute inset-0 origin-left bg-foreground"
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{`Showing the ${RESIDENCES[big].name}`}</p>
      </div>
    </section>
  );
}