import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, FileText, KeyRound, MapPin, MessageCircle } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref, phoneDisplay, phoneHref } from "@/lib/maceo-content";

/* Apni Maceo image ka path yahan daalo */
const CTA_IMAGE = "/Aerial-Maceo.png";

const steps = [
  {
    title: "Enquire",
    tag: "WhatsApp or call",
    icon: MessageCircle,
    text: "Tell us your needs. We share available homes and prices.",
    points: [
      "Share BHK, budget and move-in date",
      "Get options with floor plans",
    ],
    cta: { label: "Enquire on WhatsApp", href: bookingHref },
  },
  {
    title: "Site visit",
    tag: "On site",
    icon: MapPin,
    text: "See the home, towers and club in person.",
    points: [
      "Pick a day and time",
      "Bring family or an advisor",
    ],
    cta: { label: "Book a site visit", href: bookingHref },
  },
  {
    title: "Price & paperwork",
    tag: "In writing",
    icon: FileText,
    text: "Fix the price and check papers before paying big.",
    points: [
      "Token and price in writing",
      "Verify title, dues, OC and HRERA",
    ],
  },
  {
    title: "Registration",
    tag: "Sub-Registrar office",
    icon: KeyRound,
    text: "Register the sale deed and get your keys.",
    points: [
      "Pay stamp duty and fee on e-GRAS",
      "Deduct 1% TDS if ₹50 lakh or more",
    ],
  },
];

/* Haryana rates as reported in 2026. Publish karne se pehle confirm karein. */
const costs = [
  { value: "7", unit: "%", label: "Stamp duty", note: "Women 5%, joint 6%" },
  { value: "₹50k", unit: "max", label: "Registration fee", note: "Slab based" },
  { value: "1", unit: "%", label: "TDS by buyer", note: "₹50 lakh and above" },
];

export function HowBuyingWorksSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const once = (trigger: string) => ({ trigger, start: "top 82%", once: true });
      const blurIn = { autoAlpha: 0, y: 20, filter: "blur(10px)", duration: 0.8, ease: "power3.out", clearProps: "all" };

      /* Header: words rise, then the figures sharpen in */
      gsap
        .timeline({ scrollTrigger: once("[data-buy-intro]") })
        .from("[data-heading-word]", { yPercent: 125, duration: 1, stagger: 0.07, ease: "power4.out" })
        .from("[data-stat]", { ...blurIn, stagger: 0.1 }, "-=0.6");

      /* Timeline: line fills on scroll, each step lights up and loads as it is reached */
      const stepEls = gsap.utils.toArray<HTMLElement>("[data-step]");
      stepEls.forEach((step) => {
        step.dataset.active = "false";
        ScrollTrigger.create({
          trigger: step,
          start: "top 60%",
          end: "max",
          onToggle: (self) => {
            step.dataset.active = String(self.isActive);
          },
        });

        const fill = step.querySelector("[data-line-fill]");
        if (fill) {
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            { scaleY: 1, ease: "none", scrollTrigger: { trigger: step, start: "top 60%", end: "bottom 60%", scrub: true } },
          );
        }

        gsap.from(step.querySelectorAll("[data-step-item]"), {
          ...blurIn,
          stagger: 0.09,
          scrollTrigger: { trigger: step, start: "top 80%", once: true },
        });
      });

      /* CTA: card opens up, image settles */
      gsap
        .timeline({ scrollTrigger: once("[data-cta]") })
        .from("[data-cta]", { clipPath: "inset(12% 6% round 2rem)", autoAlpha: 0, duration: 1, ease: "power3.out", clearProps: "all" })
        .from("[data-cta-img]", { scale: 1.25, duration: 1.4, ease: "power3.out" }, 0)
        .from("[data-cta-item]", { ...blurIn, stagger: 0.1 }, 0.35);

      return () => {
        stepEls.forEach((step) => {
          step.dataset.active = "true";
        });
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="overflow-x-clip bg-[#f7f4ef] py-20 font-['Open_Sans',sans-serif] text-[#0c0c0c] [--gutter:1.25rem] sm:[--gutter:2rem] md:py-28 lg:[--gutter:3.5rem]"
    >
      <div className="mx-auto grid max-w-[calc(80rem+2*var(--gutter))] gap-14 px-[var(--gutter)] lg:grid-cols-2 lg:gap-20">
        {/* Left: intro (sticky on desktop) */}
        <div data-buy-intro className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-base text-black/60">(How buying works)</p>
          <h2 className="mt-5 text-[2rem] font-normal leading-[1.1] tracking-[-0.045em] sm:text-5xl lg:text-4xl xl:text-6xl">
            {["Buying a home,", "in four clear steps."].map((line) => (
              /* padding + negative margin: g, y, p mask ke andar poore dikhte hain */
              <span key={line} className="-mb-[0.15em] block overflow-hidden pb-[0.15em]">
                <span data-heading-word className="block whitespace-nowrap">
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <dl className="mt-10 grid grid-cols-3 gap-4">
            {costs.map((c) => (
              <div key={c.label} data-stat className="border-t-2 border-black pt-3">
                <dd className="text-3xl leading-none tracking-[-0.04em] xl:text-4xl">
                  {c.value}
                  <span className="ml-1 text-sm tracking-normal text-black/60">{c.unit}</span>
                </dd>
                <dt className="mt-2 text-sm">{c.label}</dt>
                <dd className="text-xs text-black/55">{c.note}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right: scroll timeline, text only */}
        <ol>
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.title} data-step data-active="true" className="group relative pb-14 pl-16 last:pb-0 sm:pl-20">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 z-10 flex size-11 items-center justify-center rounded-full border border-black/15 bg-white text-black/50 transition-colors duration-500 group-data-[active=true]:border-black group-data-[active=true]:bg-black group-data-[active=true]:text-white"
                >
                  <Icon className="size-5" />
                </span>

                {i < steps.length - 1 ? (
                  <span aria-hidden="true" className="absolute bottom-0 left-[1.375rem] top-11 w-0.5 -translate-x-1/2 bg-black/10">
                    <span data-line-fill className="absolute inset-0 origin-top bg-black" />
                  </span>
                ) : null}

                <div className="opacity-50 transition-opacity duration-500 group-data-[active=true]:opacity-100">
                  <p data-step-item className="text-sm text-black/55">
                    Step {i + 1} · {step.tag}
                  </p>
                  <h3 data-step-item className="mt-1 text-2xl font-normal tracking-[-0.025em] sm:text-3xl">
                    {step.title}
                  </h3>
                  <p data-step-item className="mt-3 max-w-xl text-lg leading-[1.45] text-black/80">
                    {step.text}
                  </p>
                  <ul className="mt-5 grid gap-2.5">
                    {step.points.map((point) => (
                      <li key={point} data-step-item className="flex items-start gap-3 text-base leading-relaxed">
                        <Check aria-hidden="true" className="mt-1 size-4 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  {step.cta ? (
                    <a
                      data-step-item
                      href={step.cta.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
                    >
                      {step.cta.label}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Instant CTA */}
      <div className="mx-auto mt-16 max-w-[calc(80rem+2*var(--gutter))] px-[var(--gutter)] md:mt-24">
        <div data-cta className="grid gap-3 overflow-hidden rounded-[2rem] bg-black p-3 text-white md:grid-cols-2">
          <div className="flex flex-col items-start justify-between gap-10 p-5 sm:p-9">
            <a
              data-cta-item
              href={bookingHref}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/40 px-7 py-3 transition-colors hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Enquire now
            </a>
            <div>
              <h3 data-cta-item className="text-4xl font-normal tracking-[-0.035em] md:text-5xl">
                Book a site visit
              </h3>
              <p data-cta-item className="mt-4 max-w-sm text-lg leading-relaxed text-white/70">
                Ready to move, OC received and HRERA registered.
              </p>
              <a data-cta-item href={phoneHref} className="mt-4 inline-block min-h-11 py-2 underline underline-offset-4">
                Call {phoneDisplay}
              </a>
            </div>
          </div>
          <div className="relative min-h-64 overflow-hidden rounded-[1.5rem] bg-white/5 md:min-h-[26rem]">
            <img data-cta-img src={CTA_IMAGE} alt="TARC Maceo, Sector 91 Gurugram" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>

        <p className="mt-5 text-xs text-black/55">
          Haryana rates reported in 2026, inside municipal limits. Please confirm before you pay. Not legal advice.
        </p>
      </div>
    </section>
  );
}