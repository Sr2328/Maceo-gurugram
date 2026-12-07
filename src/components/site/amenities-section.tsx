import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { amenities, bookingHref, greenLiving, services, type Amenity } from "@/lib/maceo-content";
import { cn } from "@/lib/utils";
import { MaskedWords } from "./masked-words";
import { PillCta } from "./pill-cta";

/* Two rows with a similar number of cards: 15 and 17 */
const rowOneCategories = new Set(["Water", "Fitness", "Wellness", "Kids", "Sports"]);
const rowOne = amenities.filter((item) => rowOneCategories.has(item.category));
const rowTwo = [
  ...amenities.filter((item) => !rowOneCategories.has(item.category)),
  ...services,
  ...greenLiving,
];

type BoxContent = {
  title: string;
  count: number;
  unit: string;
  text: string;
  tone: "primary" | "dark";
};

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

  /* Load the photo only the first time the card is revealed */
  useEffect(() => {
    if (revealed) setWantImage(true);
  }, [revealed]);

  /* A pinned (tapped) card closes on outside tap or Escape */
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
        "group relative h-full w-64 shrink-0 cursor-pointer overflow-hidden rounded-[1.75rem] border border-border bg-secondary text-left outline-none",
        "shadow-[0_12px_32px_-14px_rgb(0_0_0/0.3)] transition-[transform,box-shadow] duration-500",
        ease,
        "data-[revealed=true]:-translate-y-1.5 data-[revealed=true]:shadow-[0_32px_64px_-20px_rgb(0_0_0/0.55)]",
        "focus-visible:ring-2 focus-visible:ring-ring sm:w-80",
      )}
    >
      {/* Reveal layer: fallback art, photo, readability overlay */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 opacity-0 transition-opacity duration-500 group-data-[revealed=true]:opacity-100",
          ease,
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-foreground" />
        <Icon
          strokeWidth={1}
          className="absolute -bottom-8 -right-8 size-52 text-primary-foreground/15"
        />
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
      <div
        className={cn(
          "relative z-10 flex h-full flex-col justify-between gap-4 p-5 transition-colors duration-500 group-data-[revealed=true]:text-primary-foreground sm:p-6",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_18px_-8px_rgb(0_0_0/0.45)] transition-[background-color,color,transform] duration-500 group-data-[revealed=true]:rotate-[-8deg] group-data-[revealed=true]:bg-primary-foreground group-data-[revealed=true]:text-primary">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-500 group-data-[revealed=true]:border-primary-foreground/40 group-data-[revealed=true]:text-primary-foreground">
            {item.category}
          </span>
        </div>

        <div>
          <h3 className="text-lg font-semibold leading-tight tracking-tight sm:text-xl">{item.title}</h3>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground transition-colors duration-500 group-data-[revealed=true]:text-primary-foreground/90 sm:text-sm">
            {item.blurb}
          </p>
        </div>
      </div>
    </article>
  );
}

/* ---------- The coloured box that stays put ---------- */
function FixedBox({ box, side }: { box: BoxContent; side: "left" | "right" }) {
  return (
    <div
      data-amen-box
      className={cn(
        "absolute top-0 z-20 flex h-full w-44 flex-col justify-between rounded-[1.75rem] p-5 ring-[0.75rem] ring-background",
        "shadow-[0_28px_56px_-24px_rgb(0_0_0/0.55)] sm:w-64 sm:p-6 lg:w-80 lg:p-7",
        side === "left" ? "left-0" : "right-0",
        box.tone === "primary" ? "bg-primary text-primary-foreground" : "bg-foreground text-background",
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full border border-current text-base font-semibold"
      >
        M
      </span>

      <div>
        <p className="flex items-baseline gap-2 leading-none">
          <span
            data-amen-count
            data-value={box.count}
            className="text-6xl font-semibold tracking-[-0.04em] sm:text-7xl"
          >
            {box.count}
          </span>
          <span className="text-sm font-medium opacity-80 sm:text-base">{box.unit}</span>
        </p>
        <h3 className="mt-3 text-lg font-semibold leading-tight tracking-tight sm:text-xl">{box.title}</h3>
        <p className="mt-1.5 hidden text-sm leading-relaxed opacity-80 sm:block">{box.text}</p>
      </div>
    </div>
  );
}

/* ---------- One marquee row (owns its own GSAP loop) ----------
   direction="left"  → box pinned left,  cards travel left and slide under it
   direction="right" → box pinned right, cards travel right and slide under it */
function AmenityRow({
  items,
  direction,
  box,
}: {
  items: Amenity[];
  direction: "left" | "right";
  box: BoxContent;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const travelsLeft = direction === "left";

  useIsoLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(row);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const mover = row.querySelector<HTMLElement>("[data-amen-mover]");
      const boxEl = row.querySelector<HTMLElement>("[data-amen-box]");
      const counter = row.querySelector<HTMLElement>("[data-amen-count]");
      const firstSet = row.querySelectorAll<HTMLElement>('[data-amen-set="0"] [data-amen-card]');
      if (!mover || !boxEl) return;

      /* ---------- Entrance: box from its side, cards from the opposite edge ---------- */
      gsap
        .timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } })
        .from(boxEl, {
          xPercent: travelsLeft ? -30 : 30,
          autoAlpha: 0,
          duration: 1,
          ease: "power4.out",
        })
        .from(
          firstSet,
          {
            x: travelsLeft ? 160 : -160,
            y: 28,
            scale: 0.94,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "all",
          },
          0.15,
        );

      /* ---------- Count-up ---------- */
      if (counter) {
        const target = Number(counter.dataset.value ?? 0);
        const state = { value: 0 };
        counter.textContent = "0";
        gsap.to(state, {
          value: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top 88%", once: true },
          onUpdate: () => {
            counter.textContent = String(Math.round(state.value));
          },
        });
      }

      /* ---------- Endless loop: two identical sets, so one set width is seamless ---------- */
      const duration = items.length * 5.5;
      const loop = travelsLeft
        ? gsap.to(mover, { xPercent: -50, duration, ease: "none", repeat: -1, paused: true })
        : gsap.fromTo(
          mover,
          { xPercent: -50 },
          { xPercent: 0, duration, ease: "none", repeat: -1, paused: true },
        );

      /* Pause while the mouse is over the row or any card is revealed (tap / keyboard) */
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

      /* Run only while visible; scrolling nudges the speed up */
      ScrollTrigger.create({
        trigger: row,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          if (flags.hover || flags.revealed) return;
          const boost = gsap.utils.clamp(1, 3, 1 + Math.abs(self.getVelocity()) / 1200);
          gsap.to(loop, { timeScale: boost, duration: 0.25, overwrite: true });
          resetSpeed?.kill();
          resetSpeed = gsap.delayedCall(0.3, () => {
            if (!flags.hover && !flags.revealed) {
              gsap.to(loop, { timeScale: 1, duration: 0.9, overwrite: true });
            }
          });
        },
      });

      return () => {
        row.removeEventListener("pointerenter", onEnter);
        row.removeEventListener("pointerleave", onLeave);
        observer.disconnect();
        resetSpeed?.kill();
      };
    });

    return () => mm.revert();
  }, [items.length, travelsLeft]);

  return (
    <div ref={rowRef} data-amen-row className="relative h-[19rem] sm:h-[20rem]">
      {/* Taller than the row so card shadows are not clipped */}
      <div
        className={cn(
          "absolute -inset-y-8 inset-x-0 overflow-hidden motion-reduce:overflow-x-auto",
          travelsLeft
            ? "[mask-image:linear-gradient(to_right,#000_92%,transparent)]"
            : "[mask-image:linear-gradient(to_left,#000_92%,transparent)]",
        )}
      >
        <div
          data-amen-mover
          className={cn(
            "flex h-full w-max py-8",
            /* start just after the box (box width + 0.75rem) */
            travelsLeft
              ? "ml-[11.75rem] sm:ml-[16.75rem] lg:ml-[20.75rem]"
              : "motion-reduce:pr-[11.75rem] sm:motion-reduce:pr-[16.75rem] lg:motion-reduce:pr-[20.75rem]",
          )}
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              data-amen-set={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className={cn(
                "flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5",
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

      <FixedBox box={box} side={direction} />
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
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-heading]", start: "top 85%", once: true },
      });

      gsap.from("[data-amen-fade]", {
        autoAlpha: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-heading]", start: "top 85%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="amenities"
      ref={sectionRef}
      className="overflow-hidden bg-background px-5 py-20 sm:px-8 md:py-28 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* ---------- Header ---------- */}
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-amen-fade className="mb-4 text-sm font-medium text-muted-foreground">
              (Amenities)
            </p>
            <h2
              data-heading
              className="max-w-xl text-4xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-6xl"
            >
              <MaskedWords text="Your comfort starts here." />
            </h2>
          </div>

          <div className="flex max-w-sm flex-col items-start gap-5 md:items-end md:text-right">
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

        {/* ---------- Rows ---------- */}
        <div className="mt-14 flex flex-col gap-10 md:mt-20 sm:gap-12">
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

        {/* Full list once for assistive tech (the marquee copies are animated and aria-hidden) */}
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