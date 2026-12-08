import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUp, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   All footer content lives in this file.
   Links only point to sections that exist.
------------------------------------------------------------------- */
const PHONE = "+917838544277";
const PHONE_DISPLAY = "78385 44277";
const EMAIL = ""; // add once confirmed; the line is hidden while empty

const ABOUT = "Gated apartments set in lawns, water and shade in Sector 91, Gurugram, by Anant Raj (TARC). Completed and ready to move in.";
const ADDRESS = "Sector 91, Meoka, Gurugram, Haryana 122505";
const OPEN_HOUR = 10; // site visits: every day, 10:00 to 19:00 (India time)
const CLOSE_HOUR = 19;

const RESIDENCES = [
  { label: "2 BHK", href: "#residences" },
  { label: "3 BHK", href: "#residences" },
  { label: "3 BHK + Study + Servant", href: "#residences" },
  { label: "4 BHK + Servant", href: "#residences" },
  { label: "Penthouse", href: "#residences" },
];
const EXPLORE = [
  { label: "Overview", href: "#overview" },
  { label: "Residences", href: "#residences" },
  { label: "Popular choice", href: "#popular-choice" },
  { label: "Amenities", href: "#amenities" },
  { label: "Location", href: "#location" },
  { label: "FAQ", href: "#faq" },
];
const NEARBY = ["NH-8", "KMP Expressway", "Dwarka Expressway", "Mount School", "Park Hospital"];
const LEGAL = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
const WORDMARK = "Maceo";

/* ------------------------------------------------------------------ */

const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;

/* Is the sales office open right now? Calculated in India time. */
function useOfficeStatus() {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () => {
      const hour = Number(
        new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()),
      );
      const isOpen = hour >= OPEN_HOUR && hour < CLOSE_HOUR;
      setOpen(isOpen);
      setText(isOpen ? "Open now · site visits until 7 PM" : "Closed now · site visits 10 AM to 7 PM daily");
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return { text, open };
}

const linkClass =
  "relative inline-flex min-h-9 items-center text-base leading-snug text-background transition-colors after:absolute after:bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all after:duration-300 hover:text-primary hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/* Titles sit in a row as tall as the logo, so they line up with it */
function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div data-foot-col>
      <h3 className="mb-2 flex h-11 items-center text-sm text-background/55">{title}</h3>
      <ul className="grid gap-0.5">{children}</ul>
    </div>
  );
}

export function SiteFooter() {
  const reducedMotion = useReducedMotion();
  const footerRef = useRef<HTMLElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const wordInnerRef = useRef<HTMLSpanElement | null>(null);
  const status = useOfficeStatus();

  /* Keep the giant wordmark inside its container: if the letters would be wider than
     the space they have, the font shrinks until the whole word is visible. */
  useIsoLayoutEffect(() => {
    const wrap = wordRef.current;
    const inner = wordInnerRef.current;
    if (!wrap || !inner) return;

    let lastWidth = -1;
    const fit = () => {
      inner.style.fontSize = "";
      const available = wrap.clientWidth;
      const natural = inner.offsetWidth;
      if (natural > available && available > 0) {
        const size = parseFloat(getComputedStyle(inner).fontSize);
        inner.style.fontSize = `${Math.floor((size * available) / natural)}px`;
      }
      lastWidth = available;
    };

    fit();
    const observer = new ResizeObserver(() => {
      if (wrap.clientWidth !== lastWidth) fit();
    });
    observer.observe(wrap);
    void document.fonts?.ready.then(fit);

    return () => observer.disconnect();
  }, []);

  useIsoLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(footer);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-foot-brand] > *", {
        autoAlpha: 0,
        y: 24,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: footer, start: "top 85%", once: true },
      });
      gsap.from("[data-foot-col]", {
        autoAlpha: 0,
        y: 28,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.15,
        ease: "power3.out",
        scrollTrigger: { trigger: footer, start: "top 85%", once: true },
      });
      /* giant wordmark: letters rise out of their masks one by one */
      gsap.from("[data-foot-letter]", {
        yPercent: 115,
        duration: 1.3,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-foot-word]", start: "top 92%", once: true },
      });
      /* and the whole word eases up into place as the footer arrives */
      gsap.fromTo(
        "[data-foot-word]",
        { yPercent: 14 },
        { yPercent: 0, ease: "none", scrollTrigger: { trigger: footer, start: "top bottom", end: "bottom bottom", scrub: 0.6 } },
      );
    });
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, [reducedMotion]);

  /* hover a letter: it lifts and turns white (CSS handles the colour); neighbours follow a little */
  const hoverLetter = (index: number, entering: boolean) => {
    const letters = footerRef.current?.querySelectorAll<HTMLElement>("[data-foot-letter]");
    letters?.forEach((letter, i) => {
      const distance = Math.abs(i - index);
      letter.dataset.hot = entering && distance === 0 ? "true" : "false";
      if (reducedMotion) return;
      const lift = !entering ? 0 : distance === 0 ? -4 : distance === 1 ? -1.5 : 0;
      gsap.to(letter, { yPercent: lift, duration: entering ? 0.45 : 0.8, ease: "power3.out", overwrite: "auto" });
    });
  };

  return (
    <footer ref={footerRef} aria-label="TARC Maceo footer" className="relative overflow-hidden bg-foreground px-5 pt-12 text-background sm:px-8 md:pt-16 lg:px-14">
      <div className="mx-auto max-w-7xl">
        {/* ---------- Top: brand (fixed width) + four link columns ---------- */}
        <div className="grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
          <div data-foot-brand className="max-w-sm lg:max-w-none">
            <a href="#top" aria-label="TARC Maceo, back to the top" className="inline-flex h-11 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="grid size-9 place-items-center rounded-full border border-background text-sm font-medium">M</span>
              <span className="text-2xl font-semibold tracking-[-0.02em]">Maceo</span>
              <span className="mt-1 text-xs text-background/55">by TARC</span>
            </a>
            <p className="mt-3 max-w-[22rem] text-base leading-relaxed text-background/65">{ABOUT}</p>
            <p className="mt-4 flex items-center gap-2.5 text-sm font-semibold" aria-live="polite">
              <span aria-hidden="true" className="relative flex size-2">
                {status.open ? <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:animate-none" /> : null}
                <span className={cn("relative inline-flex size-2 rounded-full", status.open ? "bg-primary" : "bg-background/40")} />
              </span>
              {status.text || "Site visits daily, 10 AM to 7 PM"}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={wa("Hello, I'd like to book a site visit at TARC Maceo, Sector 91, Gurugram.")}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-background p-1.5 pr-5 text-sm font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-colors group-hover:bg-background group-hover:text-primary">
                  <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:rotate-45" />
                </span>
                Book a site visit
              </a>
              <a href={`tel:${PHONE}`} aria-label={`Call ${PHONE_DISPLAY}`} className="grid size-11 place-items-center rounded-full border border-background/30 transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Phone aria-hidden="true" className="size-4" />
              </a>
              <a href={wa("Hello, I'd like to know more about TARC Maceo.")} target="_blank" rel="noreferrer" aria-label="WhatsApp TARC Maceo" className="grid size-11 place-items-center rounded-full border border-background/30 transition-colors hover:border-primary hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <MessageCircle aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
            <Column title="Residences">
              {RESIDENCES.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className={linkClass}>{item.label}</a>
                </li>
              ))}
            </Column>

            <Column title="Explore">
              {EXPLORE.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className={linkClass}>{item.label}</a>
                </li>
              ))}
            </Column>

            <Column title="Nearby">
              {NEARBY.map((item) => (
                <li key={item} className="inline-flex min-h-9 items-center text-base leading-snug text-background/80">{item}</li>
              ))}
            </Column>

            <Column title="Visit us">
              <li>
                <a href={`tel:${PHONE}`} className={linkClass}>{PHONE_DISPLAY}</a>
              </li>
              <li>
                <a href={wa("Hello, I'd like to know more about TARC Maceo.")} target="_blank" rel="noreferrer" className={linkClass}>WhatsApp</a>
              </li>
              {EMAIL ? (
                <li>
                  <a href={`mailto:${EMAIL}`} className={linkClass}>{EMAIL}</a>
                </li>
              ) : null}
              <li className="mt-1.5 flex items-start gap-2 text-base leading-snug text-background/80">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=TARC+Maceo+Sector+91+Gurugram"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {ADDRESS}
                </a>
              </li>
            </Column>
          </div>
        </div>

        {/* ---------- Giant wordmark (always fits its container) ---------- */}
        <div
          ref={wordRef}
          data-foot-word
          aria-hidden="true"
          className="mt-10 flex select-none justify-center overflow-hidden md:mt-12"
        >
          <span
            ref={wordInnerRef}
            className="inline-flex text-[clamp(5rem,24vw,22rem)] font-semibold leading-[0.82] tracking-[-0.06em] text-primary"
          >
            {WORDMARK.split("").map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                onPointerEnter={() => hoverLetter(index, true)}
                onPointerLeave={() => hoverLetter(index, false)}
                className="-mr-[0.08em] inline-block cursor-default overflow-hidden pb-[0.1em] pr-[0.08em]"
              >
                <span data-foot-letter data-hot="false" className="inline-block transition-colors duration-300 data-[hot=true]:text-background">
                  {letter}
                </span>
              </span>
            ))}
          </span>
        </div>

        {/* ---------- Bottom bar ---------- */}
        <div className="border-t border-background/20 pb-6 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm text-background/65">
            <p>© {new Date().getFullYear()} TARC Maceo. All rights reserved.</p>
            <div className="flex items-center gap-6">
              {LEGAL.map((item) => (
                <a key={item.label} href={item.href} className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" })}
                aria-label="Back to top"
                className="group inline-flex min-h-11 items-center gap-2 font-semibold text-background transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Back to top
                <span className="grid size-9 place-items-center rounded-full border border-background/30 transition-colors group-hover:border-primary group-hover:bg-primary">
                  <ArrowUp aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5" />
                </span>
              </button>
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-background/45">
            Information is indicative and not an offer. Please verify project details on the HRERA Gurugram website. Developer: Anant Raj Limited (TARC).
          </p>
        </div>
      </div>
    </footer>
  );
}