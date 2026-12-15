import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu, MessageCircle, Phone, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { cn } from "@/lib/utils";

/* All header content lives in this file. Logo files live in /public.
   If your logo is dark, add a white version for the black mobile menu and put its path in LOGO_ON_DARK. */
const LOGO = "/Maceo-logo-1.png";
const LOGO_ON_DARK = "/Maceo-logo-1.png";

const PHONE = "+917838544277";
const PHONE_DISPLAY = "78385 44277";
const wa = (message: string) => `https://wa.me/917838544277?text=${encodeURIComponent(message)}`;
const BOOKING_HREF = wa("Hello, I'd like to book a site visit at TARC Maceo, Sector 91, Gurugram.");

type Layout = { name: string; meta: string; href: string };
const LAYOUTS: Layout[] = [
  { name: "2 BHK", meta: "1,310 – 1,404 sq ft", href: "#residences" },
  { name: "3 BHK", meta: "1,862 – 2,320 sq ft", href: "#residences" },
  { name: "3 BHK + Study + Servant", meta: "Size on request", href: "#residences" },
  { name: "4 BHK + Servant", meta: "Size on request", href: "#residences" },
  { name: "Penthouse", meta: "Size on request", href: "#residences" },
];

/* The two picture cards in the Residences menu */
const FEATURE_CARDS = [
  { title: "Popular choice", text: "Our featured layouts", href: "#popular-choice", image: "/Poplar-Choice.png", external: false },
  { title: "Book a site visit", text: "Walk the campus this week", href: BOOKING_HREF, image: "/Hero-Macro-Main.png", external: true },
];

/* Only link to sections that exist. */
const NAV = [
  { label: "Overview", href: "#overview", id: "overview", menu: false },
  { label: "Residences", href: "#residences", id: "residences", menu: true },
  { label: "Popular choice", href: "#popular-choice", id: "popular-choice", menu: false },
  { label: "Contact", href: "#hero-form", id: "", menu: false },
];

const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = "none";
};

function Logo({ onDark = false, onClick }: { onDark?: boolean; onClick?: () => void }) {
  return (
    <a
      href="#top"
      onClick={onClick}
      aria-label="Maceo, back to the top"
      className="inline-flex min-h-11 shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <img src={onDark ? LOGO_ON_DARK : LOGO} alt="" className="h-8 w-auto sm:h-10" />
    </a>
  );
}

/* Pill button used across the site: label on the left, circle on the right */
const pill =
  "group inline-flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-full p-1 pl-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  const reducedMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const hoverTimer = useRef<number | null>(null);
  const megaId = useId();

  const [megaOpen, setMegaOpen] = useState(false); // desktop Residences menu
  const [menuOpen, setMenuOpen] = useState(false); // phone menu
  const [mobileResOpen, setMobileResOpen] = useState(false);
  const [active, setActive] = useState("");

  /* which section is on screen (for the active link) */
  useEffect(() => {
    const ids = NAV.map((item) => item.id).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  /* hide on scroll down, show on scroll up (never while a menu is open) */
  useEffect(() => {
    const header = headerRef.current;
    if (reducedMotion || !header) return;
    gsap.registerPlugin(ScrollTrigger);
    const move = gsap.quickTo(header, "yPercent", { duration: 0.35, ease: "power2.out" });
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => move(self.scroll() > 240 && self.direction === 1 && !megaOpen && !menuOpen ? -130 : 0),
    });
    return () => {
      trigger.kill();
      gsap.set(header, { clearProps: "transform" });
    };
  }, [reducedMotion, megaOpen, menuOpen]);

  /* desktop mega menu: close on Escape or a click outside */
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMegaOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [megaOpen]);

  /* phone menu: lock scroll, trap focus, close on Escape, close when the screen gets wide */
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const media = window.matchMedia("(min-width: 1024px)");
    const onResize = () => media.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    media.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onResize);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  const openMegaSoon = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMegaOpen(true), 90);
  };
  const closeMegaSoon = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };
  const closeEverything = () => {
    setMegaOpen(false);
    setMenuOpen(false);
  };

  const linkBase =
    "relative inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[0.8125rem] uppercase tracking-[0.06em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-2.5 xl:px-4";

  return (
    <>
      <header
        ref={headerRef}
        onPointerLeave={(event) => event.pointerType === "mouse" && closeMegaSoon()}
        onPointerEnter={(event) => event.pointerType === "mouse" && hoverTimer.current && window.clearTimeout(hoverTimer.current)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMegaOpen(false);
        }}
        className="sticky top-0 z-50 border-b border-border/60 bg-background/90 font-['Open_Sans',sans-serif] text-foreground backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-8 lg:px-14">
          <Logo />

          {/* ---------- Desktop navigation ---------- */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((item) =>
              item.menu ? (
                <button
                  key={item.label}
                  ref={triggerRef}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={megaOpen}
                  aria-controls={megaId}
                  onPointerEnter={(event) => event.pointerType === "mouse" && openMegaSoon()}
                  onClick={() => setMegaOpen((open) => !open)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setMegaOpen(true);
                      window.setTimeout(() => document.querySelector<HTMLElement>(`#${CSS.escape(megaId)} a`)?.focus(), 60);
                    }
                  }}
                  className={cn(linkBase, megaOpen ? "bg-secondary" : "hover:bg-secondary/70")}
                >
                  {item.label}
                  <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-300", megaOpen && "rotate-180")} />
                </button>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={active === item.id && item.id ? "location" : undefined}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setMegaOpen(false)}
                  className={cn(linkBase, "hover:bg-secondary/70")}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2.5 bottom-1.5 xl:inset-x-4 h-0.5 origin-left bg-foreground transition-transform duration-300",
                      active === item.id && item.id ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </a>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <a
              href={`tel:${PHONE}`}
              aria-label={`Call ${PHONE_DISPLAY}`}
              className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Phone aria-hidden="true" className="size-4" />
            </a>
            <a
              href={BOOKING_HREF}
              target="_blank"
              rel="noreferrer"
              className={cn(pill, "bg-foreground text-background transition-colors hover:bg-primary hover:text-primary-foreground")}
            >
              Book a site visit
              <span className="grid size-9 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </span>
            </a>
          </div>

          {/* ---------- Phone and tablet: call + menu buttons ---------- */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={`tel:${PHONE}`}
              aria-label={`Call ${PHONE_DISPLAY}`}
              className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
            >
              <Phone aria-hidden="true" className="size-4" />
            </a>
            <a
              href={BOOKING_HREF}
              target="_blank"
              rel="noreferrer"
              className={cn(pill, "hidden bg-foreground text-background sm:inline-flex")}
            >
              Book a visit
              <span className="grid size-9 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </span>
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>

        {/* ---------- Desktop Residences menu (list left, two picture cards right) ---------- */}
        <AnimatePresence>
          {megaOpen ? (
            <motion.div
              key="mega"
              id={megaId}
              initial={reducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.2, 0.7, 0.2, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-border bg-background shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-[1.15fr_1fr_1fr] gap-6 px-14 pb-8 pt-6">
                <ul aria-label="Residences" className="border-t-2 border-foreground">
                  {LAYOUTS.map((layout, index) => (
                    <motion.li
                      key={layout.name}
                      initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : 0.05 + index * 0.05 }}
                      className="border-b border-border"
                    >
                      <a
                        href={layout.href}
                        onClick={closeEverything}
                        className="group flex min-h-14 items-center gap-4 px-1 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="w-6 text-xs text-muted-foreground">0{index + 1}</span>
                        <span className="flex-1 text-lg tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-1">{layout.name}</span>
                        <span className="text-sm text-muted-foreground">{layout.meta}</span>
                      </a>
                    </motion.li>
                  ))}
                </ul>

                {FEATURE_CARDS.map((card, index) => (
                  <motion.a
                    key={card.title}
                    href={card.href}
                    target={card.external ? "_blank" : undefined}
                    rel={card.external ? "noreferrer" : undefined}
                    onClick={closeEverything}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.12 + index * 0.08 }}
                    className="group relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-foreground/70 to-foreground p-5 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={card.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      onError={hideBroken}
                      draggable={false}
                      className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/10 to-transparent" />
                    <span className="flex items-end justify-between gap-3">
                      <span>
                        <span className="block text-2xl font-normal tracking-[-0.03em]">{card.title}</span>
                        <span className="mt-0.5 block text-sm text-background/80">{card.text}</span>
                      </span>
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                      </span>
                    </span>
                  </motion.a>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {/* ---------- Phone menu: black, full screen. A sibling of <header> on purpose, because backdrop-blur would trap a fixed child ---------- */}
      <AnimatePresence initial={false}>
        {menuOpen ? (
          <motion.div
            key="mobile-menu"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            initial={reducedMotion ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-foreground px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] font-['Open_Sans',sans-serif] text-background sm:px-8"
          >
            <div className="flex h-16 shrink-0 items-center justify-between sm:h-[4.5rem]">
              <Logo onDark onClick={() => setMenuOpen(false)} />
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid size-11 place-items-center rounded-full border border-background/30 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="my-4 flex flex-col border-t-2 border-background">
              {NAV.map((item, index) => {
                const delay = reducedMotion ? 0 : 0.25 + index * 0.06;
                const common = {
                  initial: reducedMotion ? false : { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: reducedMotion ? 0 : 0.45, delay },
                } as const;
                const row = "flex min-h-[3.75rem] w-full items-center gap-4 text-left text-2xl font-normal uppercase tracking-[0.02em] sm:min-h-16 sm:text-3xl";
                return item.menu ? (
                  <motion.div key={item.label} {...common} className="border-b border-background/15">
                    <button
                      type="button"
                      aria-expanded={mobileResOpen}
                      aria-controls="mobile-residences"
                      onClick={() => setMobileResOpen((open) => !open)}
                      className={cn(row, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
                    >
                      <span className="w-6 text-xs tracking-normal text-background/50">0{index + 1}</span>
                      <span className="flex-1">{item.label}</span>
                      <ChevronDown aria-hidden="true" className={cn("size-6 text-background/60 transition-transform duration-300", mobileResOpen && "rotate-180")} />
                    </button>
                    <div
                      id="mobile-residences"
                      className={cn("grid transition-[grid-template-rows] duration-300 ease-out", mobileResOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                    >
                      <ul className="overflow-hidden" aria-label="Residences">
                        {LAYOUTS.map((layout) => (
                          <li key={layout.name}>
                            <a
                              href={layout.href}
                              tabIndex={mobileResOpen ? 0 : -1}
                              onClick={() => setMenuOpen(false)}
                              className="flex min-h-12 items-center justify-between gap-3 border-t border-background/10 py-2 pl-10 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span>{layout.name}</span>
                              <span className="text-right text-xs text-background/55">{layout.meta}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                ) : (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    {...common}
                    onClick={() => setMenuOpen(false)}
                    className={cn(row, "border-b border-background/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
                  >
                    <span className="w-6 text-xs tracking-normal text-background/50">0{index + 1}</span>
                    <span className="flex-1">{item.label}</span>
                    <ArrowUpRight aria-hidden="true" className="size-6 text-background/40" />
                  </motion.a>
                );
              })}
            </nav>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.6 }}
              className="mt-auto grid gap-3 pt-4"
            >
              <a
                href={BOOKING_HREF}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
                className="group inline-flex min-h-14 items-center justify-between rounded-full bg-background p-1.5 pl-6 text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Book a site visit
                <span className="grid size-11 place-items-center rounded-full bg-foreground text-background">
                  <ArrowUpRight aria-hidden="true" className="size-5" />
                </span>
              </a>
              <div className="grid grid-cols-2 gap-3">
                <a href={`tel:${PHONE}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-background/30 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Phone aria-hidden="true" className="size-4" />
                  Call us
                </a>
                <a
                  href={wa("Hello, I'd like to know more about TARC Maceo.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-background/30 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MessageCircle aria-hidden="true" className="size-4" />
                  WhatsApp
                </a>
              </div>
              <p className="pt-2 text-center text-xs leading-relaxed text-background/55">
                {PHONE_DISPLAY} · Sector 91, Meoka, Gurugram, Haryana 122505
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}