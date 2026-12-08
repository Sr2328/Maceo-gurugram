import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Plus } from "lucide-react";

import { useIsoLayoutEffect } from "@/hooks/use-iso-layout-effect";
import { bookingHref, phoneDisplay, phoneHref } from "@/lib/maceo-content";
import { MaskedWords } from "./masked-words";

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
    q: "Is TARC Maceo Sector 91 ready to move?",
    a: [
      "Yes. TARC Maceo is a completed residential project in Sector 91, Gurugram. TARC announced that it received the Occupation Certificate (OC) in November 2022.",
      "The community offers ready-to-occupy homes. Buyers can arrange a site visit to explore the apartment, clubhouse and amenities before making a decision.",
    ],
    link: {
      label: "Book a site visit",
      href: bookingHref,
      external: true,
    },
  },
  {
    q: "What apartment configurations and sizes are available?",
    a: [
      "TARC Maceo offers 2, 3 and 4 BHK apartments, along with premium penthouses, across approximately 15.75 acres in Sector 91, Gurugram.",
      "Apartment sizes and layouts vary by configuration and resale unit. Contact us to get the available floor plans and details of the property matching your requirements.",
    ],
    link: {
      label: "Explore floor plans",
      href: "#floor-plans",
    },
  },
  {
    q: "What amenities are available at TARC Maceo?",
    a: [
      "TARC Maceo features a comprehensive lifestyle offering designed for families, including sports, wellness, recreation and everyday convenience.",
    ],
    points: [
      "Sports: Squash courts, cricket pitch, skating rink, running track and outdoor exercise zones",
      "Wellness: Swimming pool, gym, yoga and meditation room",
      "Leisure: Club Tierra, restaurant, lounge, amphitheatre and lily pond",
      "Family facilities: Kids' play area, preschool and day care",
      "Convenience: Grocery store with home delivery, shuttle service, facility management and multi-level security",
    ],
    link: {
      label: "Explore all amenities",
      href: "#amenities",
    },
  },
  {
    q: "Where is TARC Maceo located, and how is its connectivity?",
    a: [
      "TARC Maceo is located in Sector 91, New Gurugram, Haryana. The project offers connectivity to major road networks, including NH-8, Dwarka Expressway, KMP Expressway and the Multi-Utility Corridor.",
      "Its location makes it a residential option for buyers looking for connectivity to Gurugram's major employment and residential hubs.",
    ],
    link: {
      label: "See the location map",
      href: "#location",
    },
  },
  {
    q: "Are resale apartments available, and what is the price?",
    a: [
      "TARC Maceo is a completed residential community, and buyers generally enquire about resale apartments from existing owners.",
      "Prices and availability depend on the BHK configuration, apartment size, tower, floor, condition and seller's expectations. Contact us for current resale options, verified pricing and unit-specific details.",
    ],
    link: {
      label: "Check resale availability",
      href: bookingHref,
      external: true,
    },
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

const cardLink =
  "inline-flex items-center gap-1.5 border-b border-primary pb-0.5 text-sm font-semibold text-primary transition-colors hover:border-background hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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

      /* the divider line draws across, then rows rise in */
      gsap.from("[data-faq-list]", {
        clipPath: "inset(0% 100% 0% 0%)",
        duration: 1.1,
        ease: "power3.inOut",
        clearProps: "clipPath",
        scrollTrigger: { trigger: "[data-faq-list]", start: "top 88%", once: true },
      });
      gsap.utils.toArray<HTMLElement>("[data-faq-item]").forEach((item) => {
        gsap.from(item, {
          y: 24,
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
    <section id="faq" ref={sectionRef} className="overflow-x-clip bg-background px-5 py-16 sm:px-8 md:py-24 lg:px-14">
      <div className="mx-auto max-w-[96rem]">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-24">
          {/* ---------- Left: label, heading, help card ---------- */}
          <div data-faq-intro className="lg:sticky lg:top-28 lg:self-start">
            <p data-faq-fade className="text-sm text-muted-foreground">
              (Questions)
            </p>

            <h2 className="mt-5 max-w-[11ch] text-5xl font-normal leading-[1] tracking-[-0.045em] sm:text-6xl xl:text-7xl">
              <MaskedWords text="Questions buyers ask first." highlight={["first"]} />
            </h2>

            <div data-faq-fade className="mt-10 max-w-md rounded-[1.25rem] bg-foreground p-6 text-background sm:p-7">
              <p className="text-lg font-medium leading-snug">Not sure what to ask? We will walk you through the home and the paperwork.</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={bookingHref} target="_blank" rel="noreferrer" className={cardLink}>
                  Ask on WhatsApp
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
                <a href={phoneHref} className={cardLink}>
                  Call {phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* ---------- Right: accordion ---------- */}
          <ul data-faq-list className="border-t border-border">
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              return (
                <li key={faq.q} data-faq-item={index} data-open={isOpen ? "true" : "false"} className="group border-b border-border">
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${index}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:py-6"
                    >
                      <span className="flex-1 text-lg font-normal leading-snug tracking-tight sm:text-xl">{faq.q}</span>
                      <Plus
                        aria-hidden="true"
                        className="size-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-data-[open=true]:rotate-45 group-data-[open=true]:text-primary"
                      />
                    </button>
                  </h3>

                  <div
                    id={`faq-a-${index}`}
                    role="region"
                    aria-labelledby={`faq-q-${index}`}
                    className="invisible grid grid-rows-[0fr] transition-[grid-template-rows,visibility] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-data-[open=true]:visible group-data-[open=true]:grid-rows-[1fr]"
                  >
                    <div className="overflow-hidden">
                      <div className="translate-y-2 space-y-3 pb-6 pr-2 text-[0.9375rem] leading-relaxed text-muted-foreground opacity-0 transition-[opacity,transform] duration-500 group-data-[open=true]:translate-y-0 group-data-[open=true]:opacity-100 sm:pr-12">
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