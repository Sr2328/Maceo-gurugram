import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Button } from "@/components/ui/button";
import { bookingHref, navItems } from "@/lib/maceo-content";
import { BrandMark } from "./brand-mark";
import { PillCta } from "./pill-cta";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement | null>(null);

  /* Lock scroll + close on Escape while the mobile menu is open */
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  /* Hide on scroll down, show on scroll up */
  useEffect(() => {
    const header = headerRef.current;
    if (reducedMotion || !header) return;

    gsap.registerPlugin(ScrollTrigger);
    const moveHeader = gsap.quickTo(header, "yPercent", { duration: 0.35, ease: "power2.out" });
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => moveHeader(self.scroll() > 240 && self.direction === 1 ? -130 : 0),
    });

    return () => {
      trigger.kill();
      gsap.set(header, { clearProps: "transform" });
    };
  }, [reducedMotion]);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 border-b border-border/60 bg-background/90 text-foreground backdrop-blur-xl"
      >
        <div className="mx-auto flex h-20 max-w-[120rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
          <BrandMark showTag />

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-medium transition-opacity duration-200 hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <PillCta href={bookingHref} variant="primary" className="h-12 gap-2 px-6 text-[0.95rem]">
              Book a site visit
            </PillCta>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="size-11 rounded-full lg:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </Button>
        </div>
      </header>

      {/* Sibling of <header> on purpose: backdrop-blur would trap a fixed child */}
      <AnimatePresence initial={false}>
        {menuOpen ? (
          <motion.div
            key="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
            className="fixed inset-0 z-[60] flex min-h-svh flex-col bg-foreground px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-background sm:px-8"
          >
            <div className="flex items-center justify-between">
              <BrandMark inverse />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="size-11 rounded-full text-background hover:bg-background/10 hover:text-background"
              >
                <X aria-hidden="true" className="size-5" />
              </Button>
            </div>

            <nav aria-label="Mobile navigation" className="my-auto flex flex-col py-12">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.35,
                    delay: reducedMotion ? 0 : index * 0.055,
                  }}
                  className="flex min-h-14 items-center border-b border-background/20 py-2 text-3xl font-medium tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <PillCta href={bookingHref} variant="primary" className="w-full">
              Book a site visit
            </PillCta>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}