import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Plus } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref, phoneDisplay, phoneHref } from "@/lib/maceo-content";
import { MaskedWords } from "./masked-words";
import { PillCta } from "./pill-cta";

/* ---------- Content (kept here on purpose) ----------
   Facts and where they come from:
   - OC received Nov 2022, project complete, about 650 families: TARC press release (28 Nov 2022)
     and TARC investor presentations (BSE filings).
   - Developer: TARC Limited, formerly Anant Raj Global Limited, created when Anant Raj Limited's
     project division was demerged (NCLT order 24 Aug 2020); listed on NSE and BSE.
   - 16 towers, 13 floors, 788 homes, about 15.6 acres, 80% open space, 2/3/4 BHK and penthouses:
     TARC filings and listing portals.
   - "100% sold out": TARC announcement as reported by trade press.
   - RERA: portals quote different registration numbers, so no number is printed here.
   - Costs: Haryana rates as reported in 2026 (see the "How buying works" section).
   The visible answers and the FAQPage JSON-LD below come from the same data, so they always match. */
type Faq = {
  q: string;
  a: string[];
  points?: string[];
  link?: { label: string; href: string; external?: boolean };
};

const faqs: Faq[] = [
  {
    q: "Is TARC Maceo ready to move?",
    a: [
      "Yes. TARC received the Occupation Certificate (OC) for Maceo in November 2022, the project is complete, and the developer reports that all amenities are operational.",
      "About 650 families already live in the community, so you can visit and see a lived-in neighbourhood rather than a construction site.",
    ],
    link: { label: "Book a site visit", href: bookingHref, external: true },
  },
  {
    q: "Who is the developer?",
    a: [
      "Maceo is by TARC Limited (The Anant Raj Corporation), a premium real estate developer in Delhi NCR that is listed on the NSE and BSE.",
      "TARC was formerly called Anant Raj Global Limited. It was formed when the project division of Anant Raj Limited was demerged under a scheme approved in 2020, and it delivered Maceo in Gurugram.",
    ],
  },
  {
    q: "Is TARC Maceo RERA registered?",
    a: [
      "Yes, the project is registered with the Haryana Real Estate Regulatory Authority (HRERA).",
      "Property portals quote different registration numbers, so look the project up by name on the HRERA website and match the details with the seller’s papers before you pay anything.",
    ],
    link: { label: "Open the HRERA website", href: "https://haryanarera.gov.in", external: true },
  },
  {
    q: "Are homes still available to buy?",
    a: [
      "TARC announced Maceo as 100% sold out, so homes now come up through resale from existing owners.",
      "Availability and prices change often. Message us with your preferred BHK and budget and we will tell you what is currently on the market.",
    ],
    link: { label: "Ask what is available", href: bookingHref, external: true },
  },
  {
    q: "Where is it and how well connected is it?",
    a: [
      "Maceo is in Sector 91, New Gurugram, with easy access to NH-8, the KMP Expressway, the Dwarka Expressway and the Multi-Utility Corridor.",
      "Approximate distances: NH-8 about 7 km, Dwarka Expressway 5 to 6 km, IMT Manesar about 5 km and IGI Airport about 34 km. Several schools and hospitals are within a few kilometres.",
    ],
    link: { label: "See the location map", href: "#location" },
  },
  {
    q: "What sizes and configurations are there?",
    a: [
      "Maceo has 2, 3 and 4 BHK apartments and penthouses across 16 towers of 13 floors, 788 homes in all, on about 15.6 acres with around 80% open space.",
      "Sizes and layouts vary by unit, so ask us for the floor plan of any home you are considering.",
    ],
  },
  {
    q: "What amenities and services does the community have?",
    a: ["Everything below is inside the community:"],
    points: [
      "Sports: tennis, squash, badminton, half basketball, a cricket pitch, a skating rink and a running track",
      "Leisure and wellness: swimming pool, gym, yoga and meditation room, lounge, cafe, restaurant and amphitheatre",
      "Kids: toddlers’ and kids’ play areas, a sand pit and a rock climbing wall",
      "Services: preschool and day care, a grocery store with home delivery, a shuttle, multi-level security checks, facility management and a 24/7 emergency vehicle",
      "Green living: lily pond, rainwater harvesting, waste water treatment and rooftop solar panels",
    ],
    link: { label: "Explore all amenities", href: "#amenities" },
  },
  {
    q: "What should I check before buying?",
    a: ["Check these before you make any large payment:"],
    points: [
      "The project’s occupation certificate (received) and HRERA registration",
      "The seller’s title documents and the agreement terms",
      "No-dues certificates for maintenance and utilities",
      "If you are taking a loan, your bank runs its own legal and valuation check",
    ],
    link: { label: "See the four buying steps", href: "#how-it-works" },
  },
  {
    q: "What does it cost beyond the price?",
    a: [
      "Plan for stamp duty, a registration fee and, on bigger deals, TDS. In Gurugram, inside municipal limits, stamp duty is 7% for men, 5% for women and 6% for joint buyers. The registration fee is slab-based and capped at ₹50,000. The buyer deducts 1% TDS when the price is ₹50 lakh or more.",
      "These are Haryana rates as reported in 2026. Rates change, so confirm them with the Sub-Registrar office or your advisor before you pay.",
    ],
    link: { label: "How buying works", href: "#how-it-works" },
  },
  {
    q: "Can I visit before I decide?",
    a: [
      `Yes. Message us on WhatsApp or call ${phoneDisplay}, tell us a day that suits you and we will arrange the visit.`,
      "Bring your family: you can walk through the community, the amenities and the home you are considering.",
    ],
    link: { label: "Book a site visit", href: bookingHref, external: true },
  },
];

const answerText = (faq: Faq) => [...faq.a, ...(faq.points ?? [])].join(" ");

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: answerText(faq) },
  })),
};

/* "<" is escaped so the JSON can never close the script tag early */
const faqJsonLd = JSON.stringify(faqSchema).replace(/</g, "\\u003c");

export function FaqSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<number | null>(0);

  /* Points slide in when an answer opens */
  useEffect(() => {
    const section = sectionRef.current;
    if (open === null || !section) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const items = section.querySelectorAll<HTMLElement>(`[data-faq-item="${open}"] [data-faq-point]`);
    if (!items.length) return;

    const tween = gsap.from(items, {
      x: -14,
      autoAlpha: 0,
      duration: 0.5,
      stagger: 0.06,
      delay: 0.15,
      ease: "power3.out",
      clearProps: "all",
    });
    return () => {
      tween.kill();
    };
  }, [open]);

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-heading-word]", {
        yPercent: 115,
        duration: 1,
        stagger: 0.08,
        ease: "power4.out",
        scrollTrigger: { trigger: "[data-faq-intro]", start: "top 82%", once: true },
      });
      gsap.from("[data-faq-fade]", {
        autoAlpha: 0,
        y: 18,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-faq-intro]", start: "top 82%", once: true },
      });

      gsap.utils.toArray<HTMLElement>("[data-faq-item]").forEach((item) => {
        gsap.from(item, {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "all",
          scrollTrigger: { trigger: item, start: "top 92%", once: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="faq" ref={sectionRef} className="overflow-x-clip bg-background px-5 py-20 sm:px-8 md:py-28 lg:px-14">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          {/* ---------- Left: intro ---------- */}
          <div data-faq-intro className="lg:sticky lg:top-28 lg:self-start">
            <p
              data-faq-fade
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              FAQ
            </p>

            <h2 className="text-4xl font-semibold leading-[1.04] tracking-[-0.035em] md:text-5xl xl:text-6xl">
              <MaskedWords text="Questions buyers ask first." highlight={["first"]} />
            </h2>

            <p data-faq-fade className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              Straight answers on readiness, the developer, approvals and costs, so you can decide with
              confidence.
            </p>

            <ul data-faq-fade className="mt-6 flex flex-wrap gap-2">
              {["Ready to move", "OC received", "HRERA registered", "By TARC Limited"].map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium"
                >
                  <Check aria-hidden="true" className="size-3.5 text-primary" />
                  {item}
                </li>
              ))}
            </ul>

            <div data-faq-fade className="mt-8">
              <p className="text-sm font-semibold">Still have a question?</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <PillCta href={bookingHref} variant="primary" className="h-12 px-6 text-[0.95rem]">
                  Ask on WhatsApp
                </PillCta>
                <PillCta href={phoneHref} variant="outline" className="h-12 px-6 text-[0.95rem]">
                  Call {phoneDisplay}
                </PillCta>
              </div>
            </div>
          </div>

          {/* ---------- Right: accordion ---------- */}
          <ul className="border-t border-border">
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              return (
                <li
                  key={faq.q}
                  data-faq-item={index}
                  data-open={isOpen ? "true" : "false"}
                  className="group border-b border-border"
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${index}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                      className="flex w-full items-start gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-6 sm:py-6"
                    >
                      <span className="w-6 shrink-0 pt-1.5 text-sm font-semibold tabular-nums text-muted-foreground transition-colors duration-300 group-data-[open=true]:text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-lg font-semibold leading-snug tracking-tight sm:text-xl">
                        {faq.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border border-border transition-[background-color,color,border-color,transform] duration-500 group-data-[open=true]:rotate-45 group-data-[open=true]:border-primary group-data-[open=true]:bg-primary group-data-[open=true]:text-primary-foreground"
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-a-${index}`}
                    role="region"
                    aria-labelledby={`faq-q-${index}`}
                    className="invisible grid grid-rows-[0fr] transition-[grid-template-rows,visibility] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-data-[open=true]:visible group-data-[open=true]:grid-rows-[1fr]"
                  >
                    <div className="overflow-hidden">
                      <div className="translate-y-2 space-y-3 pb-6 pl-10 pr-2 text-[0.9375rem] leading-relaxed text-muted-foreground opacity-0 transition-[opacity,transform] duration-500 group-data-[open=true]:translate-y-0 group-data-[open=true]:opacity-100 sm:pl-[3.75rem] sm:pr-14">
                        {faq.a.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}

                        {faq.points ? (
                          <ul className="space-y-2">
                            {faq.points.map((point) => (
                              <li key={point} data-faq-point className="flex items-start gap-3">
                                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        {faq.link ? (
                          <a
                            href={faq.link.href}
                            {...(faq.link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                            className="inline-flex min-h-11 items-center text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {faq.link.label}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
    </section>
  );
}