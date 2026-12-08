/* ------------------------------------------------------------------
   Shared residence data: used by the Residences section and the detail page.
   Only facts already on the site are used here (layouts, sizes, the amenity list,
   distances and project facts from the FAQ). Nothing is added that the site does not state.
   Put photos in /public/images/maceo/. Missing photos fall back to a coral-to-black tile.
------------------------------------------------------------------- */

export type Residence = {
  id: string; // also the URL slug: /residences/<id>
  name: string;
  area: string;
  desc: string;
  image: string;
  rooms: string[]; // what the layout name tells us; empty = shared on request
  features: string[];
};

export const RESIDENCES: Residence[] = [
  {
    id: "2-bhk",
    name: "2 BHK",
    area: "1,310 – 1,404 sq ft",
    desc: "Open living and dining, a good fit for small families and first homes in Gurugram.",
    image: "/2BHK.png",
    rooms: ["2 bedrooms"],
    features: ["Two bedrooms", "Open living and dining", "A good fit for small families", "A good first home in Gurugram"],
  },
  {
    id: "3-bhk",
    name: "3 BHK",
    area: "1,862 – 2,320 sq ft",
    desc: "Larger living areas with garden or pond views and room for a family lounge.",
    image: "/images/maceo/residence-3bhk.jpg",
    rooms: ["3 bedrooms"],
    features: ["Three bedrooms", "Larger living areas", "Garden or pond views", "Room for a family lounge"],
  },
  {
    id: "3-bhk-study-servant",
    name: "3 BHK + Study + Servant",
    area: "Size on request",
    desc: "Three bedrooms plus a study and a servant room, made for working from home and extended families.",
    image: "/images/maceo/residence-3bhk-study.jpg",
    rooms: ["3 bedrooms", "Study", "Servant room"],
    features: ["Three bedrooms", "A separate study", "A servant room", "Made for working from home and extended families"],
  },
  {
    id: "4-bhk-servant",
    name: "4 BHK + Servant",
    area: "Size on request",
    desc: "Our most spacious regular layout, with four bedrooms and a servant room for joint families.",
    image: "/images/maceo/residence-4bhk.jpg",
    rooms: ["4 bedrooms", "Servant room"],
    features: ["Four bedrooms", "A servant room", "Our most spacious regular layout", "Made for joint families"],
  },
  {
    id: "penthouse",
    name: "Penthouse",
    area: "Size on request",
    desc: "The crown residence at Maceo, set high above the campus. Plans and availability are shared on request.",
    image: "/images/maceo/residence-penthouse.jpg",
    rooms: [],
    features: ["The crown residence at Maceo", "Set high above the campus", "Plans and availability shared on request"],
  },
];

export const getResidence = (slug: string) => RESIDENCES.find((residence) => residence.id === slug);

/* previous / next in the list, wrapping round */
export function neighbours(slug: string) {
  const index = RESIDENCES.findIndex((residence) => residence.id === slug);
  const n = RESIDENCES.length;
  return {
    index,
    prev: RESIDENCES[(index - 1 + n) % n],
    next: RESIDENCES[(index + 1) % n],
  };
}

/* The same for every layout: the project they all sit in */
export const PROJECT_FACTS = [
  { label: "Homes", value: "788" },
  { label: "Towers", value: "16 towers, 13 floors" },
  { label: "Campus", value: "About 15.6 acres" },
  { label: "Open space", value: "Around 80%" },
  { label: "Possession", value: "Ready to move" },
  { label: "Ownership", value: "Freehold" },
];

export const TRUST = ["OC received Nov 2022", "HRERA registered", "By TARC Limited"];

export const AMENITY_GROUPS = [
  { name: "Sports", items: ["Tennis", "Squash", "Badminton", "Half basketball", "Cricket pitch", "Skating rink", "Running track"] },
  {
    name: "Leisure and wellness",
    items: ["Swimming pool", "Gym", "Yoga and meditation room", "Lounge", "Cafe", "Restaurant", "Amphitheatre"],
  },
  { name: "Kids", items: ["Toddlers’ play area", "Kids’ play area", "Sand pit", "Rock climbing wall"] },
  {
    name: "Services",
    items: [
      "Preschool and day care",
      "Grocery store with home delivery",
      "Shuttle",
      "Multi-level security checks",
      "Facility management",
      "24/7 emergency vehicle",
    ],
  },
  { name: "Green living", items: ["Lily pond", "Rainwater harvesting", "Waste water treatment", "Rooftop solar panels"] },
];

/* km is only used to size the bars */
export const DISTANCES = [
  { label: "NH-8", text: "About 7 km", km: 7 },
  { label: "Dwarka Expressway", text: "5 to 6 km", km: 5.5 },
  { label: "IMT Manesar", text: "About 5 km", km: 5 },
  { label: "IGI Airport", text: "About 34 km", km: 34 },
];

export const CONNECTIVITY = ["NH-8", "KMP Expressway", "Dwarka Expressway", "Multi-Utility Corridor"];