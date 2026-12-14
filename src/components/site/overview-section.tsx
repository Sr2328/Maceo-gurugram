import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { formatStat } from "@/lib/format-stat";
import { maceoStats } from "@/lib/maceo-stats";

/* Replace the three image paths with your real photos (put them in /public). */
const IMAGES = {
  main: { src: "/Overview.png", alt: "Lawns and tower views at TARC Maceo, Sector 91, Gurugram" },
  chipA: { src: "/OverviewChip1.png" },
  chipB: { src: "/OverviewChip2.png" },
};

const LABEL = "(About Maceo)";

/* {A} and {B} become small image chips inside the sentence. */
const STATEMENT =
  "Maceo is a gated community of 788 homes on 15.58 acres in Sector 91 {A} where 80% of the land stays open {B} and around 650 families already call it home.";

const COPY =
  "A ready-to-move community by Anant Raj (TARC), with occupation certificate received. 2, 3 and 4 BHK homes close to NH-8, KMP and Dwarka Expressway.";

const CAPTION = { left: "Maceo campus · Sector 91", right: "Lawns and lily pond" };

const CTA = {
  label: "Ownership at Maceo",
  href: `https://wa.me/917838544277?text=${encodeURIComponent(
    "Hello, I'd like to know more about ownership at TARC Maceo, Sector 91, Gurugram.",
  )}`,
};

const refreshTriggers = () => ScrollTrigger.refresh();
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

function Chip({ src }: { src: string }) {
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

/* Grey base + dark fill layer; GSAP fades the fill in */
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

function OwnershipCta() {
  return (
    <a
      href={CTA.href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex min-h-14 w-full items-center justify-between gap-4 rounded-full bg-foreground p-1.5 pl-6 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
    >
      <span className="text-base">{CTA.label}</span>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
        <ArrowUpRight aria-hidden="true" className="size-5" />
      </span>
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
        if (!motion) return;

        gsap.from("[data-label]", {
          autoAlpha: 0,
          y: 14,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-label]", start: "top 90%", once: true },
        });

        gsap.fromTo(
          "[data-word-fill]",
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            duration: 0.7,
            stagger: 0.18,
            scrollTrigger: { trigger: "[data-statement]", start: "top 80%", end: "bottom 55%", scrub: 0.4 },
          },
        );

        gsap.from("[data-chip]", {
          clipPath: "inset(0% 100% 0% 0% round 999px)",
          scale: 0.7,
          duration: 1.1,
          stagger: 0.18,
          ease: "power4.out",
          scrollTrigger: { trigger: "[data-statement]", start: "top 75%", once: true },
        });

        /* Main image: reveal from the bottom, settle, then parallax */
        const card = section.querySelector<HTMLElement>("[data-image-card]");
        const img = section.querySelector<HTMLElement>("[data-image]");
        const inner = section.querySelector<HTMLElement>("[data-image-parallax]");
        if (card && img) {
          gsap
            .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: card, start: "top 88%", once: true } })
            .fromTo(
              card,
              { clipPath: "inset(100% 0% 0% 0% round 1.5rem)" },
              { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", duration: 1.3, ease: "power4.inOut" },
              0,
            )
            .from(img, { scale: 1.35, duration: 1.8 }, 0)
            .from("[data-caption]", { autoAlpha: 0, y: 10, duration: 0.7, stagger: 0.1 }, 0.9);
        }
        if (card && inner) {
          const amount = desktop ? 8 : 4;
          gsap.fromTo(
            inner,
            { yPercent: -amount },
            { yPercent: amount, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }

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
          const value = row.querySelector<HTMLElement>("[data-stat-value]");
          const trigger = { trigger: row, start: "top 90%", once: true };

          gsap.fromTo(row.querySelector("[data-line]"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut", scrollTrigger: { ...trigger } });
          gsap.from(row.querySelector("[data-stat-inner]"), { autoAlpha: 0, y: 28, duration: 0.9, ease: "power3.out", scrollTrigger: { ...trigger } });

          if (value && stat) {
            const counter = { value: 0 };
            value.textContent = formatStat(0, stat.decimals);
            gsap.to(counter, {
              value: stat.value,
              duration: 1.65,
              ease: "power2.out",
              scrollTrigger: { ...trigger },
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

  return (
    <section
      id="overview"
      ref={sectionRef}
      aria-labelledby="overview-heading"
      className="bg-secondary px-4 py-14 font-['Open_Sans',sans-serif] sm:px-8 md:py-20 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        <h2 id="overview-heading" className="sr-only">
          About TARC Maceo, Sector 91, Gurugram
        </h2>

        {/* ---------- Label + statement ---------- */}
        <p data-label className="text-base text-muted-foreground">
          {LABEL}
        </p>
        <p
          data-statement
          className="mt-5 max-w-5xl text-[1.75rem] font-normal leading-[1.25] tracking-[-0.035em] sm:text-4xl xl:text-5xl"
        >
          {STATEMENT.split(" ").map((token, index) => (
            <Fragment key={`${index}-${token}`}>
              {token === "{A}" || token === "{B}" ? (
                <Chip {...(token === "{A}" ? IMAGES.chipA : IMAGES.chipB)} />
              ) : (
                <FadeWord>{token}</FadeWord>
              )}{" "}
            </Fragment>
          ))}
        </p>

        {/* ---------- Image + copy/stats ---------- */}
        <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:gap-12 lg:gap-20">
          <div className="flex flex-col">
            <figure
              data-image-card
              className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-primary md:aspect-auto md:min-h-[30rem] md:flex-1"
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
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span data-caption className="text-foreground">{CAPTION.left}</span>
              <span data-caption>{CAPTION.right}</span>
            </div>
          </div>

          <div>
            <div data-copy className="grid justify-items-start gap-6">
              <p className="max-w-md text-base leading-relaxed text-muted-foreground">{COPY}</p>
              <OwnershipCta />
            </div>

            <div className="mt-10 md:mt-14">
              {maceoStats.map((stat) => (
                <article key={stat.title} data-stat-row className="relative py-5 md:py-6">
                  <span data-line aria-hidden="true" className="absolute left-0 top-0 h-0.5 w-full origin-left bg-foreground" />
                  <div data-stat-inner className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] items-start gap-4 sm:gap-6">
                    <p
                      aria-label={`${formatStat(stat.value, stat.decimals)}${stat.suffix} ${stat.unit}`.trim()}
                      className="flex flex-wrap items-baseline gap-1.5 text-4xl font-normal leading-none tracking-[-0.05em] sm:text-5xl lg:text-6xl"
                    >
                      <span data-stat-value>{formatStat(stat.value, stat.decimals)}</span>
                      {stat.suffix ? <span className="text-lg text-muted-foreground">{stat.suffix}</span> : null}
                      {stat.unit ? <span className="text-sm tracking-normal text-muted-foreground">{stat.unit}</span> : null}
                    </p>
                    <div>
                      <h3 className="text-base font-normal sm:text-xl">{stat.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{stat.description}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}