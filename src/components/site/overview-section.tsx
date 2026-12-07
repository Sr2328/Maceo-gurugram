import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { formatStat } from "@/lib/format-stat";
import { maceoStats } from "@/lib/maceo-stats";

/* ------------------------------------------------------------------
   All overview content lives here. Nothing is imported from maceo-content.
   Replace the three image paths with your real photos (put them in /public).
------------------------------------------------------------------- */
const IMAGES = {
  main: { src: "/Overview.png", alt: "Lawns and tower views at TARC Maceo, Sector 91, Gurugram" },
  chipA: { src: "/OverviewChip1.png", alt: "Landscaped lawn at Maceo" },
  chipB: { src: "/OverviewChip2.png", alt: "Lily pond at Maceo" },
};

const LABEL = "(About Maceo)";

/* Big statement. {A} and {B} become small rounded image chips inside the sentence. */
const STATEMENT =
  "Maceo is a gated community of 788 residences across 15.58 acres in Sector 91 {A} where 80% of the land stays open for lawns, water and shade {B} and around 650 families already call it home.";

const COPY =
  "Developed by Anant Raj (TARC), Maceo is a completed, ready-to-move community with the occupation certificate received. Homes range from 2 BHK to grand 3 and 4 BHK layouts, set around a lily pond, landscaped greens and covered parking, with NH-8, the KMP Expressway and the Dwarka Expressway close by.";

const CAPTION = { left: "Maceo campus · Sector 91", right: "Lawns and lily pond" };

const CTA = {
  label: "Ownership at Maceo",
  href: `https://wa.me/917838544277?text=${encodeURIComponent(
    "Hello, I'd like to know more about ownership at TARC Maceo, Sector 91, Gurugram.",
  )}`,
};

/* ------------------------------------------------------------------ */

const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

/* Small pill-shaped image that sits inside the sentence */
function Chip({ src }: { src: string; alt?: string }) {
  return (
    <span
      data-chip
      className="mx-[0.1em] inline-block h-[0.8em] w-[1.75em] translate-y-[0.07em] overflow-hidden rounded-full bg-primary align-baseline"
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        onLoad={refreshTriggers}
        onError={hideBroken}
        draggable={false}
        className="size-full object-cover text-[0px]"
      />
    </span>
  );
}

/* One word = grey base + dark fill layer. GSAP fades the fill in, so colour is animated
   with opacity only (smooth, works with any colour format, no layout shift). */
function FadeWord({ children }: { children: string }) {
  return (
    <span className="relative inline-block">
      <span className="text-foreground/15">{children}</span>
      <span data-word-fill aria-hidden="true" className="absolute inset-0 text-foreground">
        {children}
      </span>
    </span>
  );
}

/* CTA: dark pill, coral arrow circle on the left, label on the right */
function OwnershipCta() {
  return (
    <a
      href={CTA.href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex min-h-14 items-center gap-4 rounded-full bg-foreground p-1.5 pr-7 text-background transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-300 group-hover:bg-background group-hover:text-foreground">
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 transition-transform duration-300 group-hover:rotate-45"
        />
      </span>
      <span className="text-base font-semibold">{CTA.label}</span>
    </a>
  );
}

export function OverviewSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" },
      (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return; // reduced motion: everything stays visible and static

        /* Label */
        gsap.from("[data-label]", {
          autoAlpha: 0,
          y: 14,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-label]", start: "top 90%", once: true },
        });

        /* Statement: words fade into colour in a soft rolling wave (about 4 words mid-fade) */
        gsap.fromTo(
          "[data-word-fill]",
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            duration: 0.7,
            stagger: 0.18,
            scrollTrigger: { trigger: "[data-statement]", start: "top 78%", end: "bottom 55%", scrub: 0.4 },
          },
        );

        /* Inline image chips: wipe open from the left */
        gsap.from("[data-chip]", {
          clipPath: "inset(0% 100% 0% 0% round 999px)",
          scale: 0.7,
          duration: 1.1,
          stagger: 0.18,
          ease: "power4.out",
          scrollTrigger: { trigger: "[data-statement]", start: "top 75%", once: true },
        });

        /* Main image: clip reveal from the bottom, settle, then parallax */
        const card = section.querySelector<HTMLElement>("[data-image-card]");
        const img = section.querySelector<HTMLElement>("[data-image]");
        const inner = section.querySelector<HTMLElement>("[data-image-parallax]");
        if (card && img) {
          gsap
            .timeline({
              defaults: { ease: "power4.out" },
              scrollTrigger: { trigger: card, start: "top 88%", once: true },
            })
            .fromTo(
              card,
              { clipPath: "inset(100% 0% 0% 0% round 2rem)" },
              { clipPath: "inset(0% 0% 0% 0% round 2rem)", duration: 1.3, ease: "power4.inOut" },
              0,
            )
            .from(img, { scale: 1.35, duration: 1.8 }, 0)
            .from("[data-caption]", { autoAlpha: 0, y: 10, duration: 0.7, stagger: 0.1 }, 0.9);
        }
        if (card && inner) {
          const amount = desktop ? 8 : 4; // lighter parallax on phones
          gsap.fromTo(
            inner,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }

        /* Right column: copy and CTA */
        gsap.from("[data-copy] > *", {
          autoAlpha: 0,
          y: 24,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-copy]", start: "top 88%", once: true },
        });

        /* Stats: line draws in, content rises, number counts up */
        section.querySelectorAll<HTMLElement>("[data-stat-row]").forEach((row, index) => {
          const stat = maceoStats[index];
          const line = row.querySelector<HTMLElement>("[data-line]");
          const content = row.querySelector<HTMLElement>("[data-stat-inner]");
          const value = row.querySelector<HTMLElement>("[data-stat-value]");
          const trigger = { trigger: row, start: "top 90%", once: true } as const;

          if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut", scrollTrigger: trigger });
          if (content) gsap.from(content, { autoAlpha: 0, y: 28, duration: 0.9, ease: "power3.out", scrollTrigger: trigger });

          if (value && stat) {
            const counter = { value: 0 };
            value.textContent = formatStat(0, stat.decimals);
            gsap.to(counter, {
              value: stat.value,
              duration: 1.65,
              ease: "power2.out",
              scrollTrigger: trigger,
              onUpdate: () => {
                value.textContent = formatStat(counter.value, stat.decimals);
              },
            });
          }
        });
      },
    );

    return () => mm.revert();
  }, []);

  /* Split the statement into words and swap {A}/{B} for chips */
  const tokens = STATEMENT.split(" ");

  return (
    <section
      id="overview"
      ref={sectionRef}
      aria-labelledby="overview-heading"
      className="bg-secondary px-5 py-20 sm:px-8 md:py-28 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        <h2 id="overview-heading" className="sr-only">
          About TARC Maceo, Sector 91, Gurugram
        </h2>

        {/* ---------- Row 1: label + statement ---------- */}
        <div className="grid gap-5 md:grid-cols-[minmax(7rem,0.28fr)_minmax(0,1fr)] md:gap-10">
          <p data-label className="text-sm text-muted-foreground md:self-center">
            {LABEL}
          </p>
          <p
            data-statement
            className="max-w-5xl font-statement text-2xl font-semibold leading-[1.18] tracking-[-0.025em] sm:text-3xl md:text-[2.25rem] xl:text-[2.75rem]"
          >
            {tokens.map((token, index) =>
              token === "{A}" || token === "{B}" ? (
                <Fragment key={`chip-${index}`}>
                  <Chip {...(token === "{A}" ? IMAGES.chipA : IMAGES.chipB)} />{" "}
                </Fragment>
              ) : (
                <Fragment key={`${index}-${token}`}>
                  <FadeWord>{token}</FadeWord>{" "}
                </Fragment>
              ),
            )}
          </p>
        </div>

        {/* ---------- Row 2: image + copy/stats ---------- */}
        <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:gap-12 lg:gap-20">
          <div className="flex flex-col">
            <figure
              data-image-card
              className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-primary sm:aspect-[5/6] md:aspect-auto md:min-h-[30rem] md:flex-1"
            >
              <div data-image-parallax className="absolute inset-x-0 -top-[10%] h-[120%]">
                <img
                  data-image
                  src={IMAGES.main.src}
                  alt={IMAGES.main.alt}
                  loading="lazy"
                  decoding="async"
                  onLoad={refreshTriggers}
                  onError={hideBroken}
                  draggable={false}
                  className="size-full object-cover"
                />
              </div>
            </figure>
            <div className="mt-3 flex items-center justify-between gap-4 text-xs text-muted-foreground">
              <span data-caption className="font-medium text-foreground">{CAPTION.left}</span>
              <span data-caption>{CAPTION.right}</span>
            </div>
          </div>

          <div>
            <div data-copy className="grid justify-items-start gap-7">
              <p className="max-w-md text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">{COPY}</p>
              <OwnershipCta />
            </div>

            <div className="mt-12 md:mt-16">
              {maceoStats.map((stat) => (
                <article key={stat.title} data-stat-row className="relative py-6 md:py-7">
                  <span data-line aria-hidden="true" className="absolute left-0 top-0 h-px w-full origin-left bg-foreground/20" />
                  <div
                    data-stat-inner
                    className="grid items-center gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] sm:gap-6"
                  >
                    <p
                      aria-label={`${formatStat(stat.value, stat.decimals)}${stat.suffix} ${stat.unit}`.trim()}
                      className="flex items-baseline gap-1.5 text-5xl font-semibold leading-none tracking-[-0.045em] lg:text-6xl"
                    >
                      <span data-stat-value>{formatStat(stat.value, stat.decimals)}</span>
                      {stat.suffix ? <span className="text-xl font-medium text-muted-foreground">{stat.suffix}</span> : null}
                      {stat.unit ? <span className="text-base font-medium tracking-normal text-muted-foreground">{stat.unit}</span> : null}
                    </p>
                    <div>
                      <h3 className="text-lg font-semibold">{stat.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{stat.description}</p>
                    </div>
                  </div>
                </article>
              ))}
              <span aria-hidden="true" className="block h-px w-full bg-foreground/20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}