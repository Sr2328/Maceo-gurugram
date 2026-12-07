import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, FileText, KeyRound, MapPin, MessageCircle, type LucideIcon } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref, phoneDisplay, phoneHref } from "@/lib/maceo-content";
import { MaskedWords } from "./masked-words";
import { PillCta } from "./pill-cta";

/* ---------- Content (kept here on purpose) ----------
   Process and figures follow Haryana's resale practice as reported in 2026:
   - Stamp duty inside municipal limits (Gurugram): 7% men, 5% women, 6% joint; paid online on e-GRAS.
   - Registration fee is slab-based and capped at ₹50,000.
   - Buyer deducts 1% TDS when the price (or stamp duty value) is ₹50 lakh or more;
     since 1 April 2026 it is filed on Form 141 on the income-tax portal.
   Rates change, so confirm before publishing and before paying. */
type Step = {
  title: string;
  tag: string;
  icon: LucideIcon;
  text: string;
  points: string[];
  cta?: { label: string; href: string };
};

const steps: Step[] = [
  {
    title: "Enquire",
    tag: "WhatsApp or call",
    icon: MessageCircle,
    text: "Tell us what you are looking for. We reply with what is currently available, with floor plans and an indicative price range.",
    points: [
      "Share your preferred BHK, budget and move-in timeline",
      "Get the available options with floor plans",
      "Ask anything. There is no obligation",
    ],
    cta: { label: "Enquire on WhatsApp", href: bookingHref },
  },
  {
    title: "Site visit",
    tag: "On site",
    icon: MapPin,
    text: "See the home and the community for yourself, from the towers and courtyard to the pool and club.",
    points: [
      "Pick a day and time on WhatsApp or by phone",
      "Walk through the unit, the towers and the common areas",
      "Bring family or your advisor along",
    ],
    cta: { label: "Book a site visit", href: bookingHref },
  },
  {
    title: "Price & paperwork",
    tag: "In writing",
    icon: FileText,
    text: "Agree the price, then check the papers before you make any large payment.",
    points: [
      "Confirm the price and the token amount in writing",
      "Review the seller’s title documents and no-dues certificates",
      "Check the project’s occupation certificate (received) and HRERA registration",
      "Taking a home loan? Your bank runs its own legal and valuation check",
    ],
  },
  {
    title: "Registration",
    tag: "Sub-Registrar office",
    icon: KeyRound,
    text: "Pay the duty, sign the sale deed and register it. Registration is what makes the sale legally recognised.",
    points: [
      "Pay stamp duty and the registration fee online on Haryana’s e-GRAS portal",
      "Sign and register the sale deed at the Sub-Registrar office",
      "Deduct and deposit 1% TDS if the price is ₹50 lakh or more",
      "Collect your keys and move in",
    ],
  },
];

const costs = [
  { label: "Stamp duty", value: "7% · 5% · 6%", note: "Men · women · joint buyers, inside municipal limits" },
  { label: "Registration fee", value: "Up to ₹50,000", note: "Slab-based, capped at ₹50,000" },
  { label: "TDS, deducted by the buyer", value: "1%", note: "When the price is ₹50 lakh or more" },
];

export function HowBuyingWorksSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* ---------- Intro ---------- */
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-buy-intro]", start: "top 82%", once: true },
      });
      gsap.from("[data-buy-fade]", {
        autoAlpha: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-buy-intro]", start: "top 82%", once: true },
      });

      /* ---------- Steps: the line fills as you scroll, each step lights up when it is reached ---------- */
      const stepEls = gsap.utils.toArray<HTMLElement>("[data-step]");

      stepEls.forEach((step) => {
        step.dataset.active = "false";

        const fill = step.querySelector<HTMLElement>("[data-line-fill]");
        const card = step.querySelector<HTMLElement>("[data-step-card]");
        const items = step.querySelectorAll<HTMLElement>("[data-step-item]");
        const num = step.querySelector<HTMLElement>("[data-step-num]");

        /* Lights up (CSS transitions read data-active) once the line reaches the node */
        ScrollTrigger.create({
          trigger: step,
          start: "top 60%",
          end: "max",
          onToggle: (self) => {
            step.dataset.active = self.isActive ? "true" : "false";
          },
        });

        /* Line segment from this node down to the next one */
        if (fill) {
          gsap.set(fill, { scaleY: 0, transformOrigin: "top center" });
          gsap.to(fill, {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: step, start: "top 60%", end: "bottom 60%", scrub: true },
          });
        }

        /* Card rises in, then its points follow */
        if (card) {
          gsap.from(card, {
            y: 56,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: { trigger: step, start: "top 88%", once: true },
          });
        }
        if (items.length) {
          gsap.from(items, {
            x: -18,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: { trigger: step, start: "top 75%", once: true },
          });
        }

        /* Big numeral drifts slowly against the scroll */
        if (num) {
          gsap.fromTo(
            num,
            { yPercent: 28 },
            {
              yPercent: -28,
              ease: "none",
              scrollTrigger: { trigger: step, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
      });

      /* ---------- Costs ---------- */
      gsap.from("[data-cost]", {
        y: 36,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "all",
        scrollTrigger: { trigger: "[data-costs]", start: "top 85%", once: true },
      });

      /* Without motion, or if this effect re-runs, every step goes back to its readable default */
      return () => {
        stepEls.forEach((step) => {
          step.dataset.active = "true";
        });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="overflow-x-clip bg-secondary px-5 py-20 sm:px-8 md:py-28 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          {/* ---------- Left: intro (sticky on desktop) ---------- */}
          <div data-buy-intro className="lg:sticky lg:top-28 lg:self-start">
            <p
              data-buy-fade
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              How buying works
            </p>

            <h2 className="text-4xl font-semibold leading-[1.04] tracking-[-0.035em] md:text-5xl xl:text-6xl">
              <MaskedWords text="Buying a home, in four clear steps." highlight={["clear"]} />
            </h2>

            <p data-buy-fade className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              No jargon and no surprises. Here is what happens from your first message to the day you
              get the keys, and what to keep ready at each stage.
            </p>

            <ul data-buy-fade className="mt-6 flex flex-wrap gap-2">
              {["Ready to move", "OC received", "HRERA registered"].map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-xs font-medium"
                >
                  <Check aria-hidden="true" className="size-3.5 text-primary" />
                  {item}
                </li>
              ))}
            </ul>

            <div data-buy-fade className="mt-8 flex flex-wrap items-center gap-3">
              <PillCta href={bookingHref} variant="primary" className="h-12 px-6 text-[0.95rem]">
                Start with an enquiry
              </PillCta>
              <PillCta href={phoneHref} variant="outline" className="h-12 px-6 text-[0.95rem]">
                Call {phoneDisplay}
              </PillCta>
            </div>
          </div>

          {/* ---------- Right: timeline ---------- */}
          <ol className="relative">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const last = index === steps.length - 1;

              return (
                <li
                  key={step.title}
                  data-step
                  data-active="true"
                  className="group relative pb-12 pl-16 last:pb-0 sm:pb-16 sm:pl-20"
                >
                  {/* Node on the line */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 z-10 flex size-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-[background-color,color,border-color,transform,box-shadow] duration-500 group-data-[active=true]:scale-110 group-data-[active=true]:border-primary group-data-[active=true]:bg-primary group-data-[active=true]:text-primary-foreground group-data-[active=true]:shadow-[0_10px_24px_-8px_rgb(0_0_0/0.4)]"
                  >
                    <Icon className="size-5" />
                  </span>

                  {/* Line segment down to the next node */}
                  {!last ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-[1.375rem] top-11 w-px -translate-x-1/2 bg-border"
                    >
                      <span data-line-fill className="absolute inset-0 bg-primary" />
                    </span>
                  ) : null}

                  <div data-step-card>
                    <div className="rounded-[1.75rem] border border-border bg-background p-6 opacity-60 shadow-[0_14px_36px_-22px_rgb(0_0_0/0.35)] transition-[opacity,box-shadow] duration-500 group-data-[active=true]:opacity-100 group-data-[active=true]:shadow-[0_28px_60px_-28px_rgb(0_0_0/0.45)] sm:p-8">
                      <div className="flex items-start justify-between gap-4">
                        <span
                          data-step-num
                          className="text-5xl font-semibold leading-none tracking-[-0.05em] text-muted-foreground/40 transition-colors duration-500 group-data-[active=true]:text-primary sm:text-6xl"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
                          {step.tag}
                        </span>
                      </div>

                      <h3 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">{step.title}</h3>
                      <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">{step.text}</p>

                      <ul className="mt-5 grid gap-2.5">
                        {step.points.map((point) => (
                          <li key={point} data-step-item className="flex items-start gap-3 text-sm leading-relaxed sm:text-[0.9375rem]">
                            <span
                              aria-hidden="true"
                              className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                            >
                              <Check className="size-3.5" />
                            </span>
                            {point}
                          </li>
                        ))}
                      </ul>

                      {step.cta ? (
                        <a
                          href={step.cta.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group/cta mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="underline-offset-4 group-hover/cta:underline">{step.cta.label}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform duration-300 group-hover/cta:translate-x-1"
                          />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- Costs at a glance ---------- */}
        <div data-costs className="mt-16 md:mt-24">
          <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">Costs to plan for</h3>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
            Besides the price, these are the usual extras when you register a home in Gurugram.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {costs.map((cost) => (
              <div
                key={cost.label}
                data-cost
                className="rounded-[1.5rem] border border-border bg-background p-6 shadow-[0_14px_36px_-24px_rgb(0_0_0/0.35)]"
              >
                <p className="text-sm font-medium text-muted-foreground">{cost.label}</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{cost.value}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cost.note}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">
            Haryana rates as reported in 2026, for property inside municipal limits. Rates and rules
            change and some details depend on your situation, so confirm with the Sub-Registrar office
            or your advisor before you pay. This is general information, not legal advice.
          </p>
        </div>
      </div>
    </section>
  );
}