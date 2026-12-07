import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Building2, Dumbbell, Leaf, Route, Trees, Waves, type LucideIcon } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref } from "@/lib/maceo-content";
import { MaskedWords } from "./masked-words";
import { PillCta } from "./pill-cta";

/* ---------- Gallery content (kept here on purpose) ----------
   Photos: the community images in /public. Point any card at a new file to swap it;
   `position` is the CSS object-position crop. */
const photos = {
  aerial: "/Hero-Macro-Main.webp",
  courtyard: "/images/maceo-courtyard.jpg",
  tower: "/images/maceo-tower.jpg",
  facade: "/images/maceo-facade.jpg",
};

type GalleryItem = {
  title: string;
  text: string;
  icon: LucideIcon;
  image: string;
  position: string;
  alt: string;
};

const galleryItems: GalleryItem[] = [
  {
    title: "Open green spaces",
    text: "About 80% open space, with lawns, shade and water across the community.",
    icon: Trees,
    image: photos.courtyard,
    position: "50% 60%",
    alt: "Landscaped courtyard with lawn between the Maceo towers",
  },
  {
    title: "Water, close to home",
    text: "A lily pond and a swimming pool bring water into everyday life.",
    icon: Waves,
    image: photos.aerial,
    position: "46% 72%",
    alt: "Aerial view of the pool and lawn at the centre of Maceo",
  },
  {
    title: "Towers with room to breathe",
    text: "16 towers of 13 floors, with balconies that look out onto the greens.",
    icon: Building2,
    image: photos.tower,
    position: "50% 30%",
    alt: "Maceo tower with vertical fins and balconies",
  },
  {
    title: "Everything on site",
    text: "Courts, tracks, play areas and a club, all inside the gates.",
    icon: Dumbbell,
    image: photos.facade,
    position: "50% 50%",
    alt: "White Maceo tower facade with green balconies",
  },
  {
    title: "Green living",
    text: "Rainwater harvesting, treated waste water reuse and rooftop solar panels.",
    icon: Leaf,
    image: photos.aerial,
    position: "20% 40%",
    alt: "Maceo towers rising above landscaped grounds",
  },
  {
    title: "Well connected",
    text: "Easy access to NH-8, KMP and Dwarka Expressways and the Multi-Utility Corridor.",
    icon: Route,
    image: photos.aerial,
    position: "82% 45%",
    alt: "Maceo towers on the right side of the community",
  },
];

export function GallerySection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(section);

    /* ---------- All screens: intro entrance ---------- */
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-gal-intro]", start: "top 82%", once: true },
      });

      gsap.from("[data-gal-fade]", {
        autoAlpha: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-gal-intro]", start: "top 82%", once: true },
      });
    });

    /* ---------- Desktop: pin the stage, scroll sideways ----------
       Below lg (and with reduced motion) the row is a normal swipeable strip. */
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = section.querySelector<HTMLElement>("[data-gal-stage]");
      const viewport = section.querySelector<HTMLElement>("[data-gal-viewport]");
      const track = section.querySelector<HTMLElement>("[data-gal-track]");
      const bar = section.querySelector<HTMLElement>("[data-gal-progress]");
      if (!stage || !viewport || !track) return;

      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (bar) gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });

      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar) gsap.set(bar, { scaleX: self.progress });
          },
        },
      });

      section.querySelectorAll<HTMLElement>("[data-gal-card]").forEach((card) => {
        const img = card.querySelector<HTMLElement>("[data-gal-img]");

        /* Cards ease up to full size as they arrive */
        gsap.fromTo(
          card,
          { scale: 0.94 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: slide,
              start: "left 100%",
              end: "left 70%",
              scrub: true,
            },
          },
        );

        /* Photo drifts against the card for depth */
        if (img) {
          gsap.fromTo(
            img,
            { xPercent: -8, scale: 1.25 },
            {
              xPercent: 8,
              scale: 1.25,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        }
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="gallery" ref={sectionRef} className="overflow-x-clip bg-background">
      <div
        data-gal-stage
        className="flex flex-col gap-10 px-5 py-20 sm:px-8 md:py-28 lg:h-svh lg:flex-row lg:items-center lg:gap-12 lg:px-14 lg:pb-10 lg:pt-24"
      >
        {/* ---------- Intro (stays put while the cards move) ---------- */}
        <div data-gal-intro className="flex shrink-0 flex-col items-start lg:w-[26rem] xl:w-[30rem]">
          <p
            data-gal-fade
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Gallery
          </p>

          <h2 className="text-4xl font-semibold leading-[1.04] tracking-[-0.035em] md:text-5xl xl:text-6xl">
            <MaskedWords text="Life at Maceo, framed by green and water." highlight={["green"]} />
          </h2>

          <p data-gal-fade className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Lawns, a lily pond, a pool and 16 towers set around open courtyards. Take a look around
            the community.
          </p>

          <div data-gal-fade className="mt-8 flex flex-wrap items-center gap-3">
            <PillCta href={bookingHref} variant="primary" className="h-12 px-6 text-[0.95rem]">
              Book a site visit
            </PillCta>
            <PillCta href="#amenities" variant="outline" className="h-12 px-6 text-[0.95rem]">
              Explore amenities
            </PillCta>
          </div>

          {/* Scroll progress (desktop, motion allowed) */}
          <div className="mt-12 hidden w-full items-center gap-4 lg:motion-safe:flex">
            <span className="shrink-0 text-xs font-medium text-muted-foreground">Scroll to explore</span>
            <div className="h-px flex-1 bg-border">
              <div data-gal-progress className="h-full w-full bg-foreground" />
            </div>
          </div>
        </div>

        {/* ---------- Cards ---------- */}
        <div
          data-gal-viewport
          className="-mx-5 min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:-mr-14 lg:mx-0 lg:snap-none lg:overflow-hidden lg:px-0 lg:[mask-image:linear-gradient(to_right,transparent,#000_3%)] [&::-webkit-scrollbar]:hidden"
        >
          <div data-gal-track className="flex w-max gap-4 pr-5 sm:gap-5 sm:pr-8 lg:pr-14">
            {galleryItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  data-gal-card
                  className="group relative h-[26rem] w-[17rem] shrink-0 snap-start overflow-hidden rounded-[1.75rem] bg-muted sm:w-[20rem] lg:h-[min(34rem,70svh)] lg:w-[22rem] xl:w-[25rem]"
                >
                  <img
                    data-gal-img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{ objectPosition: item.position }}
                    className="absolute inset-0 size-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/15 to-transparent"
                  />

                  <span className="absolute left-5 top-5 rounded-full border border-primary-foreground/30 bg-foreground/25 px-2.5 py-1 text-xs font-medium text-primary-foreground backdrop-blur-md sm:left-6 sm:top-6">
                    {String(index + 1).padStart(2, "0")} / {String(galleryItems.length).padStart(2, "0")}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-5 text-primary-foreground sm:p-6">
                    <span className="flex size-11 items-center justify-center rounded-full border border-primary-foreground/30 bg-primary-foreground/15 backdrop-blur-md transition-colors duration-300 group-hover:bg-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-semibold leading-tight tracking-tight">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/85">{item.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}