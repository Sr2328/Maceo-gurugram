import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";

/* Maceo ka transparent logo (PNG/SVG) ka path. Khaali chhodne par "M" wala text logo use hota hai. */
const LOGO_SRC = "/Maceo-logo-1.png";

const MIN_SECONDS = 2.8; // kam se kam itni der preloader dikhega
const MAX_WAIT_SECONDS = 8; // page slow ho tab bhi isse zyada nahi rukega

const GREY = "grayscale(1)";
const COLOUR = "grayscale(0)";

function Logo() {
  return LOGO_SRC ? (
    <img src={LOGO_SRC} alt="" draggable={false} className="h-full w-auto max-w-[82vw] object-contain" />
  ) : (
    <span className="flex aspect-square h-full items-center justify-center rounded-full border-[4px] border-current font-['Open_Sans',sans-serif] text-7xl font-normal leading-none tracking-[-0.05em] sm:text-8xl">
      M
    </span>
  );
}

export function Preloader() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [done, setDone] = useState(false);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden"; // preloader ke dauran page scroll nahi hoga

    const q = gsap.utils.selector(root);
    const progress = { value: 0 };
    const fillEl = q("[data-pre-fill]")[0] as HTMLElement;
    const countEl = q("[data-pre-count]")[0] as HTMLElement;
    const render = () => {
      fillEl.style.transform = `scaleX(${progress.value / 100})`;
      countEl.textContent = String(Math.round(progress.value)).padStart(3, "0");
    };

    /* Page ready = window load + fonts, with a safety limit */
    const ready = new Promise<void>((resolve) => {
      const onLoad = () => (document.fonts ? document.fonts.ready.then(() => resolve()) : resolve());
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
      window.setTimeout(resolve, MAX_WAIT_SECONDS * 1000);
    });

    let cancelled = false;
    const exit = () => {
      if (cancelled) return;
      gsap
        .timeline({
          onComplete: () => {
            html.style.overflow = previousOverflow;
            setDone(true);
            ScrollTrigger.refresh();
          },
        })
        .to(q("[data-pre-bottom]"), { autoAlpha: 0, duration: 0.3, ease: "power2.in" })
        .to(root, { yPercent: -100, duration: reduce ? 0.4 : 1, ease: "power4.inOut" }, "-=0.1");
    };

    const ctx = gsap.context(() => {
      const drop = q("[data-pre-drop]");
      const logo = q("[data-pre-logo]");
      const tag = q("[data-pre-tag]");
      const bottom = q("[data-pre-bottom]");

      /* Bottom loader: fills to 92%, waits for the page, then completes */
      const load = gsap.timeline({ onUpdate: render });
      load
        .fromTo(bottom, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0)
        .to(progress, { value: 92, duration: reduce ? 0.6 : MIN_SECONDS - 0.4, ease: "power1.inOut" }, 0.2)
        .add(() => {
          void ready.then(() => {
            gsap.to(progress, { value: 100, duration: 0.4, ease: "power2.out", onUpdate: render, onComplete: () => void gsap.delayedCall(0.25, exit) });
          });
        });

      if (reduce) {
        gsap.set(logo, { filter: COLOUR, opacity: 1 });
        gsap.fromTo([drop, tag], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
        return;
      }

      /* Logo: gravity drop in grey, bounce, then slowly turns into its real colour */
      const distance = window.innerHeight / 2 + 260;
      gsap.set(drop, { autoAlpha: 1 });
      gsap
        .timeline()
        .fromTo(drop, { y: -distance }, { y: 0, duration: 1.25, ease: "bounce.out" }, 0.15)
        /* small squash when it first hits the ground */
        .to(drop, { scaleY: 0.84, scaleX: 1.08, transformOrigin: "50% 100%", duration: 0.09, ease: "power2.out" }, 0.58)
        .to(drop, { scaleY: 1, scaleX: 1, duration: 0.45, ease: "elastic.out(1, 0.5)" }, 0.67)
        /* grey -> real colour, slowly */
        .fromTo(logo, { filter: GREY, opacity: 0.5 }, { filter: COLOUR, opacity: 1, duration: 1.6, ease: "power2.inOut" }, 1.4)
        /* small text under the logo */
        .fromTo(
          tag,
          { autoAlpha: 0, y: 10, letterSpacing: "0.45em" },
          { autoAlpha: 1, y: 0, letterSpacing: "0.2em", duration: 1, ease: "power3.out" },
          1.9,
        );
    }, root);

    return () => {
      cancelled = true;
      ctx.revert();
      html.style.overflow = previousOverflow;
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading TARC Maceo"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f7f4ef] text-primary"
    >
      <span className="sr-only">Loading TARC Maceo</span>

      {/* Logo, centered */}
      <div data-pre-drop style={{ opacity: 0 }} className="h-28 px-6 will-change-transform sm:h-36 md:h-44" aria-hidden="true">
        <div data-pre-logo style={{ filter: GREY, opacity: 0.5 }} className="h-full">
          <Logo />
        </div>
      </div>

      {/* Tagline just above the loader line, loader flush with the bottom edge */}
      <div data-pre-bottom aria-hidden="true" style={{ opacity: 0 }} className="absolute inset-x-0 bottom-0 font-['Open_Sans',sans-serif]">
        <div className="relative mb-3 flex items-end justify-center px-5 sm:px-8 lg:px-14">
          <p
            data-pre-tag
            style={{ opacity: 0 }}
            className="whitespace-nowrap text-xs uppercase tracking-[0.2em] text-foreground/65 sm:text-sm md:text-base"
          >
            Maceo by TARC
          </p>
          <span data-pre-count className="absolute bottom-0 right-5 text-xs tabular-nums text-foreground/55 sm:right-8 sm:text-sm lg:right-14">
            000
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden bg-foreground/15 sm:h-2">
          <div data-pre-fill className="h-full origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}