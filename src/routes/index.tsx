import { createFileRoute } from "@tanstack/react-router";

import { HeroSection } from "@/components/site/hero-section";
import { MarqueeSection } from "@/components/site/marquee-section";
import { OverviewSection } from "@/components/site/overview-section";
import { ResidencesSection } from "@/components/site/residence-section";
import { PopularChoiceSection } from "@/components/site/popular-choice-section";
import { AmenitiesSection } from "@/components/site/amenities-section";
import { GallerySection } from "@/components/site/gallery-section";
import { HowBuyingWorksSection } from "@/components/site/how-buying-works-section";
import { LocationSection } from "@/components/site/location-section";
import { FaqSection } from "@/components/site/faq-section";
import { SiteHeader } from "@/components/site/site-header";
import { TopBar } from "@/components/site/top-bar";
import { heroImage } from "@/lib/maceo-content";
import { SiteFooter } from "@/components/site/site-footer";
import { ReviewsSection } from "@/components/site/reviews-section";

/* TODO: replace with your real domain before launch (used for canonical, og:url, og:image). */
const SITE_URL = "https://www.example.com";
const PHONE = "+917838544277";

const TITLE = "TARC Maceo, Sector 91 Gurugram | Ready-to-Move Apartments";
const DESCRIPTION =
  "TARC Maceo by Anant Raj (TARC): a completed, gated community on 15.58 acres in Sector 91, Gurugram. 2, 3 and 4 BHK homes with 80% open space, lawns and water. Call 78385 44277.";

const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ApartmentComplex",
      name: "TARC Maceo",
      description:
        "Gated residential community on 15.58 acres in Sector 91, Gurugram, developed by Anant Raj (TARC).",
      url: SITE_URL,
      telephone: PHONE,
      numberOfAccommodationUnits: 788,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Sector 91, Meoka",
        addressLocality: "Gurugram",
        addressRegion: "Haryana",
        postalCode: "122505",
        addressCountry: "IN",
      },
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Lily pond and seating", value: true },
        { "@type": "LocationFeatureSpecification", name: "Covered parking", value: true },
      ],
    },
    { "@type": "Organization", name: "TARC Maceo", url: SITE_URL, telephone: PHONE },
    { "@type": "WebSite", name: "TARC Maceo", url: SITE_URL },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#F4493F" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "TARC Maceo" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: absolute(heroImage) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: absolute(heroImage) },
    ],
    links: [
      { rel: "canonical", href: SITE_URL },
      { rel: "preload", as: "image", href: heroImage, type: "image/webp", fetchPriority: "high" },
    ],
    scripts: [{
      type: "application/ld+json",
      children: `{"@context":"https://schema.org","@graph":[{"@type":"ApartmentComplex","name":"TARC Maceo","description":"Gated residential community on 15.58 acres in Sector 91, Gurugram, developed by Anant Raj (TARC).","url":"${SITE_URL}","telephone":"${PHONE}","numberOfAccommodationUnits":788,"address":{"@type":"PostalAddress","streetAddress":"Sector 91, Meoka","addressLocality":"Gurugram","addressRegion":"Haryana","postalCode":"122505","addressCountry":"IN"},"amenityFeature":[{"@type":"LocationFeatureSpecification","name":"Lily pond and seating","value":true},{"@type":"LocationFeatureSpecification","name":"Covered parking","value":true}]},{"@type":"Organization","name":"TARC Maceo","url":"${SITE_URL}","telephone":"${PHONE}"},{"@type":"WebSite","name":"TARC Maceo","url":"${SITE_URL}"}]}`,
    }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-foreground focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-background"
      >
        Skip to content
      </a>
      <TopBar />
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <MarqueeSection />
        <OverviewSection />
        <ResidencesSection />
        <PopularChoiceSection />
        <AmenitiesSection />
        {/* Next: Amenities, Steps, EMI, Location, FAQ, Contact. Add each here as it is built. */}
        <GallerySection />
        <HowBuyingWorksSection />
        <LocationSection />
        <ReviewsSection />
        <FaqSection />
        <SiteFooter />
      </main>

    </div>
  );
}