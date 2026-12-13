import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { amenities, bookingHref, greenLiving, services, type Amenity } from "@/lib/maceo-content";
import { cn } from "@/lib/utils";
import { PillCta } from "./pill-cta";

/* Two rows with a similar number of cards: 15 and 17 */
const rowOneCategories = new Set(["Water", "Fitness", "Wellness", "Kids", "Sports"]);
const rowOne = amenities.filter((item) => rowOneCategories.has(item.category));
const rowTwo = [
  ...amenities.filter((item) => !rowOneCategories.has(item.category)),
  ...services,
  ...greenLiving,
];

type BoxContent = { title: string; count: number; unit: string; text: string; tone: "primary" | "dark" };

const ease = "ease-[cubic-bezier(0.22,0.61,0.36,1)]";

/* ---------- Card: hover, tap or keyboard reveals the photo ---------- */
function AmenityCard({ item, focusable }: { item: Amenity; focusable: boolean }) {
  const Icon = item.icon;
  const cardRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const [wantImage, setWantImage] = useState(false);
  const [imageReady, setImageReady] = useState(false);

  const revealed = hovered || pinned || focused;

  useEffect(() => {
    if (revealed) setWantImage(true);
  }, [revealed]);

  /* A tapped card closes on outside tap or Escape */
  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) setPinned(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPinned(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pinned]);

  return (
    <article
      ref={cardRef}
      data-amen-card
      data-revealed={revealed ? "true" : "false"}
      role={focusable ? "button" : undefined}
      tabIndex={focusable ? 0 : undefined}
      aria-pressed={focusable ? pinned : undefined}
      aria-label={focusable ? item.title : undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => setPinned((value) => !value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setPinned((value) => !value);
        }
      }}
      className={cn(
        "group relative h-52 w-full shrink-0 cursor-pointer overflow-hidden rounded-[1.5rem] border border-border bg-secondary text-left outline-none",
        "transition-[transform,box-shadow] duration-500 focus-visible:ring-2 focus-visible:ring-ring md:h-full md:w-80 md:rounded-[1.75rem]",
        "md:data-[revealed=true]:-translate-y-1.5 md:data-[revealed=true]:shadow-[0_32px_64px_-20px_rgb(0_0_0/0.55)]",
        ease,
      )}
    >
      {/* Reveal layer */}
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 opacity-0 transition-opacity duration-500 group-data-[revealed=true]:opacity-100", ease)}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-foreground" />
        <Icon strokeWidth={1} className="absolute -bottom-8 -right-8 size-52 text-primary-foreground/15" />
        {wantImage ? (
          <img
            src={item.image}
            alt=""
            decoding="async"
            draggable={false}
            onLoad={() => setImageReady(true)}
            onError={() => setImageReady(false)}
            style={{ objectPosition: item.imagePosition }}
            className={cn(
              "absolute inset-0 size-full scale-110 object-cover opacity-0 transition-[opacity,transform] duration-700 group-data-[revealed=true]:scale-100",
              ease,
              imageReady && "opacity-100",
            )}
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/45 to-foreground/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-between gap-4 p-5 transition-colors duration-500 group-data-[revealed=true]:text-primary-foreground md:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors duration-500 group-data-[revealed=true]:bg-primary-foreground group-data-[revealed=true]:text-primary">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <span className="text-sm text-muted-foreground transition-colors duration-500 group-data-[revealed=true]:text-primary-foreground">
            {item.category}
          </span>
        </div>
        <div>
          <h3 className="text-xl font-normal leading-tight tracking-[-0.025em] md:text-2xl">{item.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground transition-colors duration-500 group-data-[revealed=true]:text-primary-foreground/90">
            {item.blurb}
          </p>
        </div>
      </div>
    </article>
  );
}

/* ---------- Stable box: horizontal on top (mobile), side box (md and up) ---------- */
function FixedBox({ box, side }: { box: BoxContent; side: "left" | "right" }) {
  return (
    <div
      data-amen-box
      className={cn(
        "relative z-20 flex w-full items-center gap-4 rounded-[1.5rem] p-5",
        "md:absolute md:top-0 md:h-full md:w-64 md:flex-col md:items-start md:justify-between md:rounded-[1.75rem] md:p-6 md:ring-[0.75rem] md:ring-background lg:w-80 lg:p-7",
        side === "left" ? "md:left-0" : "md:right-0",
        box.tone === "primary" ? "bg-primary text-primary-foreground" : "bg-foreground text-background",
      )}
    >
      <span
        aria-hidden="true"
        className="hidden size-12 items-center justify-center rounded-full border border-current text-base font-semibold md:flex"
      >
        M
      </span>
      <div className="flex w-full items-center gap-4 md:block">
        <p className="flex shrink-0 items-baseline gap-2 leading-none">
          <span data-amen-count data-value={box.count} className="text-5xl font-normal tracking-[-0.05em] md:text-7xl">
            {box.count}
          </span>
          <span className="hidden text-base opacity-80 md:inline">{box.unit}</span>
        </p>
        <div className="min-w-0">
          <h3 className="text-lg font-normal leading-tight tracking-[-0.02em] md:mt-3 md:text-2xl">{box.title}</h3>
          <p className="mt-1 text-xs opacity-75 md:hidden">{box.unit}</p>
          <p className="mt-2 hidden text-sm leading-relaxed opacity-80 md:block">{box.text}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- One marquee part ----------
   Mobile: cards travel bottom to top under the box.
   md and up: cards travel sideways and slide under the pinned box. */
function AmenityRow({ items, direction, box }: { items: Amenity[]; direction: "left" | "right"; box: BoxContent }) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const travelsLeft = direction === "left";

  useIsoLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(row);

    mm.add(
      {
        mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const mobile = Boolean(context.conditions?.mobile);
        const mover = row.querySelector<HTMLElement>("[data-amen-mover]");
        const boxEl = row.querySelector<HTMLElement>("[data-amen-box]");
        const counter = row.querySelector<HTMLElement>("[data-amen-count]");
        const firstSet = row.querySelectorAll<HTMLElement>('[data-amen-set="0"] [data-amen-card]');
        if (!mover || !boxEl) return;

        const sign = travelsLeft ? 1 : -1;
        const trigger = { trigger: row, start: "top 88%", once: true };

        /* Entrance */
        gsap
          .timeline({ scrollTrigger: { ...trigger } })
          .from(boxEl, {
            ...(mobile ? { y: 24 } : { xPercent: -30 * sign }),
            autoAlpha: 0,
            duration: 1,
            ease: "power4.out",
          })
          .from(
            firstSet,
            {
              ...(mobile ? { y: 60 } : { x: 160 * sign, y: 28 }),
              autoAlpha: 0,
              duration: 1,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "all",
            },
            0.15,
          );

        /* Count-up */
        if (counter) {
          const state = { value: 0 };
          counter.textContent = "0";
          gsap.to(state, {
            value: Number(counter.dataset.value ?? 0),
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { ...trigger },
            onUpdate: () => {
              counter.textContent = String(Math.round(state.value));
            },
          });
        }

        /* Endless loop: two identical sets, so half the length is seamless */
        const options = { duration: items.length * (mobile ? 4 : 5.5), ease: "none", repeat: -1, paused: true };
        const loop = mobile
          ? gsap.fromTo(mover, { yPercent: 0 }, { yPercent: -50, ...options })
          : travelsLeft
            ? gsap.fromTo(mover, { xPercent: 0 }, { xPercent: -50, ...options })
            : gsap.fromTo(mover, { xPercent: -50 }, { xPercent: 0, ...options });

        /* Pause on hover, or while any card is revealed */
        const flags = { hover: false, revealed: false };
        let resetSpeed: { kill: () => void } | undefined;

        const syncSpeed = () => {
          resetSpeed?.kill();
          gsap.to(loop, {
            timeScale: flags.hover || flags.revealed ? 0 : 1,
            duration: 0.6,
            ease: "power2.out",
            overwrite: true,
          });
        };
        const onEnter = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          flags.hover = true;
          syncSpeed();
        };
        const onLeave = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          flags.hover = false;
          syncSpeed();
        };
        row.addEventListener("pointerenter", onEnter);
        row.addEventListener("pointerleave", onLeave);

        const observer = new MutationObserver(() => {
          flags.revealed = row.querySelector('[data-revealed="true"]') !== null;
          syncSpeed();
        });
        observer.observe(row, { subtree: true, attributes: true, attributeFilter: ["data-revealed"] });

        /* Run only while visible; on desktop, scrolling nudges the speed up */
        ScrollTrigger.create({
          trigger: row,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            if (mobile || flags.hover || flags.revealed) return;
            const boost = gsap.utils.clamp(1, 3, 1 + Math.abs(self.getVelocity()) / 1200);
            gsap.to(loop, { timeScale: boost, duration: 0.25, overwrite: true });
            resetSpeed?.kill();
            resetSpeed = gsap.delayedCall(0.3, () => {
              if (!flags.hover && !flags.revealed) gsap.to(loop, { timeScale: 1, duration: 0.9, overwrite: true });
            });
          },
        });

        return () => {
          row.removeEventListener("pointerenter", onEnter);
          row.removeEventListener("pointerleave", onLeave);
          observer.disconnect();
          resetSpeed?.kill();
        };
      },
    );

    return () => mm.revert();
  }, [items.length, travelsLeft]);

  return (
    <div ref={rowRef} className="flex flex-col gap-3 md:relative md:block md:h-[20rem]">
      <FixedBox box={box} side={direction} />

      <div
        className={cn(
          "relative h-[27rem] overflow-hidden motion-reduce:overflow-y-auto",
          "[mask-image:linear-gradient(to_bottom,transparent,#000_8%,#000_90%,transparent)]",
          "md:absolute md:inset-x-0 md:-inset-y-8 md:h-auto md:motion-reduce:overflow-x-auto",
          travelsLeft
            ? "md:[mask-image:linear-gradient(to_right,#000_92%,transparent)]"
            : "md:[mask-image:linear-gradient(to_left,#000_92%,transparent)]",
        )}
      >
        <div
          data-amen-mover
          className={cn(
            "flex w-full flex-col md:h-full md:w-max md:flex-row md:py-8",
            travelsLeft
              ? "md:ml-[16.75rem] lg:ml-[20.75rem]"
              : "md:motion-reduce:pr-[16.75rem] lg:motion-reduce:pr-[20.75rem]",
          )}
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              data-amen-set={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className={cn(
                "flex shrink-0 flex-col gap-3 pb-3 md:flex-row md:gap-5 md:pb-0 md:pr-5",
                copy === 1 && "motion-reduce:hidden",
              )}
            >
              {items.map((item) => (
                <AmenityCard key={`${copy}-${item.title}`} item={item} focusable={copy === 0} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AmenitiesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = { trigger: "[data-heading]", start: "top 85%", once: true };
      gsap.from("[data-heading-word]", {
        yPercent: 125,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { ...trigger },
      });
      gsap.from("[data-amen-fade]", {
        autoAlpha: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { ...trigger },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="amenities"
      ref={sectionRef}
      className="overflow-hidden bg-background px-4 py-14 font-['Open_Sans',sans-serif] sm:px-8 md:py-20 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Header ---------- */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-amen-fade className="text-base text-muted-foreground">
              (Amenities)
            </p>
            <h2
              data-heading
              className="mt-4 text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl xl:text-6xl"
            >
              {["Your comfort", "starts here."].map((line) => (
                <span key={line} className="-mb-[0.15em] block overflow-hidden pb-[0.15em]">
                  <span data-heading-word className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h2>
          </div>

          <div className="flex max-w-sm flex-col items-start gap-4 md:items-end md:text-right">
            <p data-amen-fade className="text-base leading-relaxed text-muted-foreground">
              Sports, wellness, play and everyday services, all inside the community.
            </p>
            <div data-amen-fade>
              <PillCta href={bookingHref} variant="dark">
                See it in person
              </PillCta>
            </div>
          </div>
        </div>

        {/* ---------- Two parts ---------- */}
        <div className="mt-10 flex flex-col gap-10 sm:gap-12 md:mt-16">
          <AmenityRow
            items={rowOne}
            direction="left"
            box={{
              title: "Play, fitness & wellness",
              count: rowOne.length,
              unit: "amenities",
              text: "Courts, tracks, a pool and calm corners for every age and every pace.",
              tone: "primary",
            }}
          />
          <AmenityRow
            items={rowTwo}
            direction="right"
            box={{
              title: "Leisure, services & green living",
              count: rowTwo.length,
              unit: "amenities & services",
              text: "Dining, evenings out, everyday services and a lighter footprint.",
              tone: "dark",
            }}
          />
        </div>

        <p className="mt-10 text-xs leading-relaxed text-muted-foreground">
          Hover or tap a card to see a photo. Photos are illustrative stock images, not the actual
          facilities. Amenities and services as listed by the developer; details may change.
        </p>

        {/* Full list once for assistive tech */}
        <ul className="sr-only">
          {[...rowOne, ...rowTwo].map((item) => (
            <li key={item.title}>
              {item.title}: {item.blurb}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}