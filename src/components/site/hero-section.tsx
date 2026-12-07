import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { Check, MapPin } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref, headlineLines, heroImage, trustItems } from "@/lib/maceo-content";
import { PillCta } from "./pill-cta";

export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const hero = heroRef.current;
    if (reducedMotion || !hero) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(hero);

    mm.add({ desktop: "(min-width: 768px)" }, (ctx) => {
      const { desktop } = ctx.conditions as { desktop: boolean };
      const scrollRange = { trigger: hero, start: "top top", end: "bottom top" } as const;

      /* ---------- Intro (unchanged order, same timings) ---------- */
      gsap
        .timeline({ defaults: { ease: "power4.out" }, delay: 0.05 })
        .from("[data-hero-bg]", { scale: 1.16, duration: 2, ease: "power3.out" }, 0)
        .from("[data-wordmark-letter]", { yPercent: 110, duration: 1.25, stagger: 0.07 }, 0.1)
        .from("[data-hero-eyebrow]", { opacity: 0, y: 14, duration: 0.8 }, 0.8)
        .from("[data-h1-word]", { yPercent: 115, duration: 1.05, stagger: 0.09 }, 0.9)
        .from("[data-hero-badge]", { opacity: 0, y: 16, duration: 0.8 }, 1)
        .from("[data-hero-copy]", { opacity: 0, y: 18, duration: 0.9 }, 1.05)
        .from(
          "[data-cta]",
          { opacity: 0, y: 22, scale: 0.94, duration: 0.85, stagger: 0.09, clearProps: "all" },
          1.2,
        )
        .from("[data-trust]", { opacity: 0, y: 14, duration: 0.7, stagger: 0.08 }, 1.35);

      /* ---------- Scroll: the letters of "Maceo" drift apart (gap opens) ---------- */
      gsap.to("[data-wordmark-row]", {
        columnGap: desktop ? "0.16em" : "0.08em",
        ease: "none",
        scrollTrigger: { ...scrollRange, end: "bottom 30%", scrub: 0.6 },
      });

      /* ---------- Scroll: wordmark drifts down and softens ---------- */
      gsap.to("[data-wordmark]", {
        yPercent: desktop ? 16 : 10,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: { ...scrollRange, scrub: 0.6 },
      });

      /* ---------- Scroll: photo drifts slower than the card (parallax) ---------- */
      gsap.to("[data-hero-bg]", {
        yPercent: desktop ? 9 : 5,
        ease: "none",
        scrollTrigger: { ...scrollRange, scrub: true },
      });

      /* ---------- Scroll: content lifts away gently ---------- */
      gsap.to("[data-hero-content]", {
        y: desktop ? -48 : -24,
        ease: "none",
        scrollTrigger: { ...scrollRange, end: "bottom 40%", scrub: 0.6 },
      });

      /* ---------- Scroll: card shrinks as the next section arrives ---------- */
      gsap.to("[data-hero-card]", {
        scale: 0.96,
        borderRadius: 40,
        transformOrigin: "50% 100%",
        ease: "none",
        scrollTrigger: { trigger: hero, start: "bottom 85%", end: "bottom top", scrub: true },
      });
    });

    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="TARC Maceo, Sector 91, Gurugram"
      className="scroll-mt-24 px-3 pb-3 pt-3"
    >
      <div
        data-hero-card
        className="relative flex min-h-[max(38rem,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-[2rem] bg-primary text-primary-foreground"
      >
        {/* Background image + readability gradient */}
        <div aria-hidden="true" className="absolute inset-0">
          <div
            data-hero-bg
            className="absolute -inset-y-[12%] inset-x-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/10 to-foreground/10" />
        </div>

        {/* Giant, softly tinted wordmark. Sized by width AND height so it never crowds the content */}
        <div
          data-wordmark
          aria-hidden="true"
          className="pointer-events-none relative z-10 flex justify-center px-2 pt-24 sm:pt-28"
        >
          <span
            data-wordmark-row
            className="flex select-none gap-0 text-[clamp(5.5rem,min(29vw,44svh),32rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-primary-foreground/75"
          >
            {"Maceo".split("").map((letter, index) => (
              <span key={`${letter}-${index}`} className="inline-block overflow-hidden pb-[0.04em]">
                <span data-wordmark-letter className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
          </span>
        </div>

        {/* Bottom content: headline left, details right. gap-y keeps it clear of the wordmark */}
        <div
          data-hero-content
          className="relative z-10 mt-auto grid gap-x-12 gap-y-6 px-5 pb-6 pt-10 sm:px-8 md:grid-cols-2 md:items-end md:px-12 md:pb-8 lg:px-16"
        >
          <div>
            <p
              data-hero-eyebrow
              className="mb-3 flex items-center gap-2.5 text-sm font-medium text-primary-foreground/90 sm:mb-4 sm:text-base"
            >
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              Sector 91, Gurugram <span aria-hidden="true">·</span> by Anant Raj (TARC)
            </p>

            <h1 className="text-4xl font-semibold leading-[1] tracking-[-0.04em] sm:text-5xl lg:text-6xl xl:text-7xl">
              {headlineLines.map((line, lineIndex) => (
                <span
                  key={lineIndex}
                  className="-mb-[0.12em] flex flex-wrap gap-x-[0.22em] overflow-hidden pb-[0.12em]"
                >
                  {line.map((word) => (
                    <span key={word} data-h1-word className="inline-block">
                      {word}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div className="flex max-w-xl flex-col gap-4 md:ml-auto md:max-w-md lg:max-w-lg">
            <p
              data-hero-badge
              className="inline-flex w-fit items-center gap-2.5 rounded-xl bg-foreground/40 px-4 py-2.5 text-sm font-medium text-primary-foreground backdrop-blur-sm"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-primary-foreground" />
              Site visits open
              <span className="font-semibold">Book this week</span>
            </p>

            <p
              data-hero-copy
              className="text-base font-medium leading-relaxed text-primary-foreground/90 sm:text-lg"
            >
              Generous homes, open lawns and the quiet presence of water, all in a community ready
              to welcome you.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <PillCta href={bookingHref} variant="primary">
                Book a site visit
              </PillCta>
              <PillCta href="#overview" variant="glass">
                Explore residences
              </PillCta>
            </div>
          </div>
        </div>

        {/* Trust bar */}
        <div className="relative z-10 grid grid-cols-2 gap-x-4 gap-y-3 bg-foreground/55 px-5 py-4 text-sm font-medium backdrop-blur-md sm:px-8 md:grid-cols-4 md:gap-4 md:px-12 lg:px-16">
          {trustItems.map((item) => (
            <div key={item} data-trust className="flex min-h-6 items-center gap-2.5">
              <Check aria-hidden="true" className="size-4 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}