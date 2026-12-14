import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";
import { RESIDENCES } from "@/lib/residences";

/* Section copy lives here; the residences themselves live in @/lib/residences */
const PHONE = "+917838544277";
const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;

const LABEL = "(Residences)";
const HEADING = "Homes sized for how you live.";
const INTRO = "From 2 BHK to a penthouse, on one landscaped campus. Sizes are indicative.";
const STATS = [
  { value: "5", label: "layouts" },
  { value: "788", label: "homes" },
  { value: "80%", label: "open space" },
];
const ROTATE_SECONDS = 3;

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
          {/* padding + negative margin: g, y, p cut nahi hote */}
          <span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
            <span data-heading-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/* Actions on top of the big photo. Mobile: Details, Price sheet and Call in one row */
function ActionRow({ id, name, tabbable }: { id: string; name: string; tabbable: boolean }) {
  const tab = tabbable ? 0 : -1;
  const pill =
    "inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none sm:px-5";
  const round =
    "size-11 shrink-0 place-items-center rounded-full border border-background/40 text-background transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex items-center gap-2">
      <Link to="/residences/$slug" params={{ slug: id }} tabIndex={tab} className={cn(pill, "bg-background text-foreground")}>
        Details
        <ArrowRight aria-hidden="true" className="hidden size-4 sm:block" />
      </Link>
      <a
        href={wa(messageFor(name))}
        target="_blank"
        rel="noreferrer"
        tabIndex={tab}
        className={cn(pill, "border border-background/40 text-background")}
      >
        Price sheet
        <ArrowUpRight aria-hidden="true" className="hidden size-4 sm:block" />
      </a>
      <a href={`tel:${PHONE}`} tabIndex={tab} aria-label={`Call about the ${name}`} className={cn(round, "grid")}>
        <Phone aria-hidden="true" className="size-4" />
      </a>
      <a href={wa(messageFor(name))} target="_blank" rel="noreferrer" tabIndex={tab} aria-label={`WhatsApp about the ${name}`} className={cn(round, "hidden sm:grid")}>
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

  const goTo = (index: number) => {
    if (bigRef.current === index || !gridRef.current) return;
    gsap.registerPlugin(Flip);
    flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-card]"));
    setOrder([...baseOrder.slice(index), ...baseOrder.slice(0, index)]);
  };

  /* Card tap: on phones, bring the big card back into view */
  const select = (index: number) => {
    goTo(index);
    if (window.matchMedia("(max-width: 639px)").matches) {
      gridRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    if (reducedMotion) return;
    gsap.registerPlugin(Flip);
    Flip.from(state, { duration: 1.05, ease: "power3.inOut", scale: false, nested: true, absolute: false, overwrite: "auto" });
  }, [order, reducedMotion]);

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
      const head = { trigger: "[data-heading]", start: "top 88%", once: true };
      gsap.from("[data-heading-word]", { yPercent: 125, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { ...head } });
      gsap.from("[data-fade]", { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { ...head } });
      gsap.from("[data-card]", {
        autoAlpha: 0,
        y: 48,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out",
        /* "all" mat karna: wo inline `order` style bhi hata deta hai */
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: "[data-grid]", start: "top 88%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="residences"
      ref={sectionRef}
      aria-labelledby="residences-heading"
      className="scroll-mt-20 bg-background px-4 py-14 font-['Open_Sans',sans-serif] sm:px-8 md:py-20 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Header ---------- */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-20">
          <div>
            <p data-fade className="text-base text-muted-foreground">
              {LABEL}
            </p>
            <h2
              id="residences-heading"
              data-heading
              className="mt-4 max-w-xl text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl xl:text-6xl"
            >
              <MaskedWords text={HEADING} />
            </h2>
          </div>
          <div className="w-full max-w-xl lg:justify-self-end">
            <p data-fade className="text-base leading-relaxed text-muted-foreground">
              {INTRO}
            </p>
            <dl data-fade className="mt-6 grid grid-cols-3 gap-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="border-t-2 border-foreground pt-3">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-3xl font-normal tracking-[-0.04em] sm:text-4xl">{stat.value}</dd>
                  <dd aria-hidden="true" className="text-sm text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* ---------- Bento: one big card + four small ---------- */}
        <ul
          ref={gridRef}
          data-grid
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={(e) => e.target.matches(":focus-visible") && setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          className="mt-10 grid scroll-mt-20 auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] md:mt-14 md:gap-4 lg:auto-rows-[17rem] lg:grid-cols-4"
        >
          {RESIDENCES.map((item, i) => {
            const isBig = i === big;
            return (
              <li
                key={item.id}
                data-card
                style={{ order: order.indexOf(i) }}
                className={isBig ? "col-span-2 row-span-3 sm:row-span-2" : "col-span-1 row-span-1"}
              >
                <article
                  role={isBig ? undefined : "button"}
                  tabIndex={isBig ? undefined : 0}
                  aria-label={isBig ? undefined : `Show the ${item.name}`}
                  onClick={isBig ? undefined : () => select(i)}
                  onKeyDown={(e) => {
                    if (!isBig && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      select(i);
                    }
                  }}
                  className={cn(
                    "group relative isolate flex size-full flex-col justify-between overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-primary to-foreground text-background md:rounded-[1.75rem]",
                    !isBig && "cursor-pointer",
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
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/90 via-foreground/25 to-foreground/10" />

                  <span className="m-2.5 w-fit rounded-full bg-foreground/55 px-2.5 py-1 text-[0.6875rem] backdrop-blur-md sm:m-4 sm:text-xs">
                    {isBig ? "Ready to move" : item.area}
                  </span>

                  <div className="p-3 sm:p-4 md:p-5">
                    <div className="flex items-end justify-between gap-2">
                      <h3
                        className={cn(
                          "font-normal leading-tight tracking-[-0.025em]",
                          isBig ? "text-2xl sm:text-3xl md:text-4xl" : "text-sm sm:text-lg md:text-xl",
                        )}
                      >
                        {item.name}
                      </h3>
                      {!isBig ? (
                        <span aria-hidden="true" className="hidden size-10 shrink-0 place-items-center rounded-full bg-background text-foreground sm:grid">
                          <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
                        </span>
                      ) : null}
                    </div>

                    {/* details only on the big card */}
                    <div
                      aria-hidden={!isBig}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-700",
                        isBig ? "grid-rows-[1fr] opacity-100 delay-500" : "invisible grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="mt-2 line-clamp-2 max-w-md text-sm leading-relaxed text-background/85 md:line-clamp-3 md:text-base">
                          {item.desc}
                        </p>
                        <p className="my-3 text-sm">
                          {item.area} · Price on request
                        </p>
                        <ActionRow id={item.id} name={item.name} tabbable={isBig} />
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        {/* ---------- Progress ---------- */}
        <div className="mt-3 flex items-center gap-4">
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
                className="relative h-11 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-border">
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