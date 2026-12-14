/// <reference lib="dom" />
/// <reference lib="es2020" />

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";

/* Har line = ek photo. src mein apni file ka path, alt mein photo ka naam likho.
   Line add ya delete kar sakte ho; order hi layout tay karta hai. */
const images = [
  { src: "/TARC-MACEO.jpg", alt: "TARC Maceo gallery photo 1" },
  { src: "/Tarc-maceo-Potrati.png", alt: "TARC Maceo gallery photo 2" },
  { src: "/Aerial-tarc.png", alt: "TARC Maceo gallery photo 3" },
  { src: "/Hero-Macro-Main.png", alt: "TARC Maceo gallery photo 4" },
  { src: "/Balcony-tarc.png", alt: "TARC Maceo gallery photo 5" },
  { src: "/Parking-Maceo.png", alt: "TARC Maceo gallery photo 6" },
  { src: "/Rooftop Infinity Pool Skyline.png", alt: "TARC Maceo gallery photo 7" },
  { src: "/maceo-club.png", alt: "TARC Maceo gallery photo 8" },
  { src: "/Entrance-maceo.png", alt: "TARC Maceo gallery photo 9" },
  { src: "/images/gallery-10.jpg", alt: "TARC Maceo gallery photo 10" },
  { src: "/images/gallery-11.jpg", alt: "TARC Maceo gallery photo 11" },
  { src: "/images/gallery-12.jpg", alt: "TARC Maceo gallery photo 12" },
  { src: "/images/gallery-13.jpg", alt: "TARC Maceo gallery photo 13" },
  { src: "/images/gallery-14.jpg", alt: "TARC Maceo gallery photo 14" },
  { src: "/images/gallery-15.jpg", alt: "TARC Maceo gallery photo 15" },
  { src: "/images/gallery-16.jpg", alt: "TARC Maceo gallery photo 16" },
  { src: "/images/gallery-17.jpg", alt: "TARC Maceo gallery photo 17" },
  { src: "/images/gallery-18.jpg", alt: "TARC Maceo gallery photo 18" },
  { src: "/images/gallery-19.jpg", alt: "TARC Maceo gallery photo 19" },
  { src: "/images/gallery-20.jpg", alt: "TARC Maceo gallery photo 20" },
  { src: "/images/gallery-21.jpg", alt: "TARC Maceo gallery photo 21" },
  { src: "/images/gallery-22.jpg", alt: "TARC Maceo gallery photo 22" },
];

/* Har pattern columns ki list hai: wide = chaudi, tall = portrait, stack = 2 images upar-neeche */
type Column = "wide" | "tall" | "stack";
const patterns: Column[][] = [
  ["wide", "tall", "stack"],
  ["stack", "wide"],
  ["tall", "stack", "tall"],
];

const widths: Record<Column, string> = {
  wide: "w-[85vw] md:w-[46rem]",
  tall: "w-[68vw] md:w-[23rem]",
  stack: "w-[68vw] md:w-[28rem]",
};

/* Images ko pattern ke hisaab se columns mein baanto */
function buildColumns() {
  const columns: { type: Column; items: typeof images }[] = [];
  const order = patterns.flat();
  for (let used = 0, i = 0; used < images.length; i++) {
    const type = order[i % order.length];
    const count = type === "stack" ? 2 : 1;
    columns.push({ type, items: images.slice(used, used + count) });
    used += count;
  }
  return columns;
}

const columns = buildColumns();

export function GallerySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const pinned = useRef(false);

  const slide = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const amount = dir * track.clientWidth * 0.6;
    /* Desktop par page scroll hi gallery chalata hai */
    if (pinned.current) window.scrollBy({ top: amount, behavior: "smooth" });
    else track.scrollBy({ left: amount, behavior: "smooth" });
  };

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    /* phone ka address bar hide/show hone par jhatka na lage */
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const scrollTrigger = { trigger: section, start: "top 75%", once: true };
      gsap.from("[data-gallery-word]", { yPercent: 125, duration: 1, stagger: 0.08, ease: "power4.out", scrollTrigger: { ...scrollTrigger } });
      gsap.from("[data-gallery-img]", {
        clipPath: "inset(0% 100% 0% 0% round 0.375rem)",
        duration: 1.1,
        stagger: 0.12,
        ease: "power3.inOut",
        clearProps: "clipPath",
        scrollTrigger: { ...scrollTrigger },
      });
    });

    /* Mobile + desktop: section ruk jata hai aur scroll karne par images side mein chalti hain */
    mm.add("(min-height: 500px) and (prefers-reduced-motion: no-preference)", () => {
      const track = trackRef.current;
      const pin = pinRef.current;
      if (!track || !pin) return;

      pinned.current = true;
      track.scrollLeft = 0;
      gsap.set(track, { overflow: "visible", scrollSnapType: "none" });
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);

      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      /* Ungli se side mein swipe karne par bhi gallery chale */
      let lastX = 0;
      let lastY = 0;
      const onStart = (e: TouchEvent) => {
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      };
      const onMove = (e: TouchEvent) => {
        const dx = e.touches[0].clientX - lastX;
        const dy = e.touches[0].clientY - lastY;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        if (Math.abs(dx) > Math.abs(dy)) window.scrollBy(0, -dx * 1.4);
      };
      track.style.touchAction = "pan-y";
      track.addEventListener("touchstart", onStart, { passive: true });
      track.addEventListener("touchmove", onMove, { passive: true });

      return () => {
        pinned.current = false;
        track.style.touchAction = "";
        track.removeEventListener("touchstart", onStart);
        track.removeEventListener("touchmove", onMove);
      };
    });

    return () => mm.revert();
  }, []);

  const arrow =
    "flex size-12 items-center justify-center rounded-full border border-black/20 transition-colors hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="overflow-x-clip bg-[#f7f4ef] font-['Open_Sans',sans-serif] text-[#0c0c0c] [--gutter:1.25rem] sm:[--gutter:2rem] lg:[--gutter:3.5rem]"
    >
      <div ref={pinRef} className="flex flex-col justify-center overflow-hidden bg-[#f7f4ef] py-14 md:py-20 motion-safe:[@media(min-height:500px)]:h-svh motion-safe:[@media(min-height:500px)]:py-6">
        <div className="flex flex-col gap-6 px-[var(--gutter)] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-base text-black/60">(Gallery)</p>
            <h2 className="mt-5 text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl lg:text-4xl xl:text-6xl">
              {["A closer look at", "life at TARC Maceo."].map((line) => (
                <span key={line} className="-mb-[0.15em] block overflow-hidden pb-[0.15em]">
                  <span data-gallery-word className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h2>
          </div>
          <div className="flex gap-3">
            <button type="button" aria-label="Previous photos" onClick={() => slide(-1)} className={arrow}>
              <ArrowLeft className="size-5" />
            </button>
            <button type="button" aria-label="Next photos" onClick={() => slide(1)} className={arrow}>
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-8 flex h-[min(26rem,56svh)] min-h-0 shrink-0 snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:h-[min(34rem,58svh)] md:gap-4"
        >
          {columns.map((column, c) => (
            <div key={c} className={`flex h-full shrink-0 snap-start flex-col gap-3 md:gap-4 ${widths[column.type]}`}>
              {column.items.map((image) => (
                <div key={image.src} data-gallery-img className="min-h-0 flex-1 overflow-hidden rounded-md bg-black/5">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}