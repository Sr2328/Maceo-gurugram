import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { marqueeFeatures } from "@/lib/maceo-content";

export function MarqueeSection() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (reducedMotion || !section || !track) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
      let resetSpeed: { kill: () => void } | undefined;

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const speed = gsap.utils.clamp(1, 2.8, 1 + Math.abs(self.getVelocity()) / 1400);
          gsap.to(loop, { timeScale: speed, duration: 0.25, overwrite: true });
          resetSpeed?.kill();
          resetSpeed = gsap.delayedCall(0.3, () => {
            gsap.to(loop, { timeScale: 1, duration: 0.9, overwrite: true });
          });
        },
      });
    }, section);

    return () => context.revert();
  }, [reducedMotion]);

  return (
    <section
      id="amenities"
      ref={sectionRef}
      aria-label="Maceo community highlights"
      className="overflow-hidden bg-foreground py-7 text-background sm:py-8"
    >
      <div ref={trackRef} aria-hidden="true" className="maceo-marquee-track flex w-max">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center gap-7 pr-7 sm:gap-10 sm:pr-10">
            {marqueeFeatures.map((feature) => (
              <div key={`${group}-${feature}`} className="flex items-center gap-7 sm:gap-10">
                <span className="whitespace-nowrap text-2xl font-medium tracking-tight sm:text-3xl md:text-4xl">
                  {feature}
                </span>
                <span className="text-2xl text-primary sm:text-3xl" aria-hidden="true">
                  ✦
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}