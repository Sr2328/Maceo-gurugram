import {
  Activity,
  Baby,
  Beer,
  CloudRain,
  Coffee,
  Droplets,
  Dumbbell,
  Feather,
  Flame,
  Flower2,
  Footprints,
  Gamepad2,
  Goal,
  GraduationCap,
  Hand,
  Mountain,
  Recycle,
  ShieldCheck,
  ShoppingBasket,
  Shapes,
  Siren,
  Snowflake,
  Sofa,
  Sun,
  Target,
  CircleDot,
  Theater,
  Trophy,
  UtensilsCrossed,
  Waves,
  Wrench,
  Bus,
  type LucideIcon,
} from "lucide-react";

/* Facts below come from TARC's own page (tarc.in/tarc-maceo), its investor decks (BSE filings)
   and listing sites. Sources differ slightly on land area (15.57 to 15.58 acres), so it is
   rounded. Re-check anything before it goes live. */
export const projectFacts = {
  area: "15.6 acres",
  towers: 16,
  units: 788,
  floors: 13,
  families: "650",
  openSpace: "80%",
  bhk: "2, 3 and 4 BHK apartments and penthouses",
};

/* Every image used on the page lives here. Swap a path (or add real photos to /public)
   and each section picks it up. */
export const images = {
  hero: "/Hero-Macro-Main.webp",
  courtyard: "/images/maceo-courtyard.jpg",
  tower: "/images/maceo-tower.jpg",
  facade: "/images/maceo-facade.jpg",
};

export const heroImage = images.hero;

export const phoneDisplay = "+91 78385 44277";
export const phoneHref = "tel:+917838544277";

export const bookingHref = `https://wa.me/917838544277?text=${encodeURIComponent(
  "Hello, I’d like to book a site visit at TARC Maceo, Sector 91, Gurugram.",
)}`;

export const navItems = [
  { label: "Residences", href: "#overview" },
  { label: "Amenities", href: "#amenities" },
  { label: "Gallery", href: "#gallery" },
  { label: "Calculator", href: "#calculator" },
  { label: "Location", href: "#location" },
  { label: "FAQ", href: "#faq" },
];

/* Edit these freely – they feed the dark top bar. */
export const topBar = {
  status: "Site visits open 7 days",
  area: "Sector 91, Gurugram",
  hours: "Mon–Sun 10:00–19:00",
};

export const marqueeFeatures = [
  "80% open space",
  "Lily pond",
  "Sector 91 Gurugram",
  "Ready to move",
  "Near NH-8 and KMP",
  "Rainwater harvesting",
];

export const trustItems = ["OC received", "HRERA registered", "Freehold", "Ready to move"];

export const headlineLines = [
  ["Live", "in"],
  ["open", "air."],
];

/* Overview section. Swap the image files in /public for real photos any time. */
export const overview = {
  heading: "Spacious homes, set in open air.",
  aboutLabel: "About Maceo",
  paragraphs: [
    "Maceo is a gated community of 16 towers on about 15.6 acres in Sector 91, Gurugram, with 2, 3 and 4 BHK apartments and penthouses, by Anant Raj (TARC).",
    "About 650 families already live here, with easy access to NH-8, the KMP and Dwarka Expressways and the Multi-Utility Corridor.",
  ],
  statement:
    "Ready-to-move homes with 80% open space, green and water areas, all in one address.",
  images: {
    main: { src: images.courtyard, alt: "Landscaped courtyard with lawn and pool between the Maceo towers" },
    top: [
      { src: images.tower, alt: "Maceo tower with vertical fins and balconies" },
      { src: images.facade, alt: "White Maceo tower facade with green balconies" },
    ],
  },
};


/* ---------- Amenities ----------
   Each facility uses its own external Unsplash photograph. These are illustrative
   lifestyle photos, not verified photographs of facilities at TARC Maceo.
   `imagePosition` controls the crop used by the existing card component.
   Titles and facts come from the developer's page (tarc.in/tarc-maceo); blurbs are light copy.
*/
export type Amenity = {
  title: string;
  category: string;
  /** Two short sentences, shown on the card and in full when it is revealed. */
  blurb: string;
  icon: LucideIcon;
  image: string;
  /** CSS object-position for the crop, e.g. "50% 80%". */
  imagePosition: string;
};

const pic = (image: string, imagePosition = "50% 50%") => ({ image, imagePosition });

/* Dedicated image URLs: one relevant image per amenity/service/green feature. */
const facilityImages = {
  swimmingPool: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=1200&q=85",
  gym: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=85",
  yoga: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=85",
  toddlerPlay: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=1200&q=85",
  squash: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=1200&q=85",
  sportsBar: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200&q=85",
  restaurant: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=85",
  gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&q=85",
  climbing: "https://images.unsplash.com/photo-1522163182402-834f871fd851?w=1200&q=85",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&q=85",
  amphitheater: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200&q=85",
  lounge: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85",
  kidsPlay: "https://images.unsplash.com/photo-1564429238817-393bd4286b2d?w=1200&q=85",
  lilyPond: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&q=85",
  badminton: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=1200&q=85",
  basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&q=85",
  skating: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=1200&q=85",
  tennis: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=1200&q=85",
  cricket: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1200&q=85",
  reflexology: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=85",
  outdoorFitness: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=1200&q=85",
  runningTrack: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=1200&q=85",
  barbecue: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=1200&q=85",
  preschool: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1200&q=85",
  grocery: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=85",
  shuttle: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1200&q=85",
  security: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1200&q=85",
  facilityManagement: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=85",
  emergencyVehicle: "https://images.unsplash.com/photo-1587745416684-47953f16f02f?w=1200&q=85",
  rainwater: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1200&q=85",
  wastewater: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&q=85",
  solar: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=85",
};

export const amenities: Amenity[] = [
  { title: "Swimming Pool", category: "Water", icon: Waves, ...pic(facilityImages.swimmingPool), blurb: "Start the morning with laps or end the day with a slow float. A refreshing escape that sits right outside your door." },
  { title: "Gym", category: "Fitness", icon: Dumbbell, ...pic(facilityImages.gym), blurb: "Strength, cardio and everything in between, without the commute. Fit a workout around your day, whenever it suits you." },
  { title: "Yoga & Meditation Room", category: "Wellness", icon: Flower2, ...pic(facilityImages.yoga), blurb: "A quiet room set aside to stretch, breathe and reset. Begin the day gently or wind down after a long one." },
  { title: "Toddlers Play Area", category: "Kids", icon: Baby, ...pic(facilityImages.toddlerPlay), blurb: "A softer corner made for the youngest residents. Little ones play close by while parents stay within sight." },
  { title: "Squash Court", category: "Sports", icon: Target, ...pic(facilityImages.squash), blurb: "Fast rallies and quick games, a short walk from home. Settle a friendly rivalry without leaving the community." },
  { title: "Sports Bar", category: "Leisure", icon: Beer, ...pic(facilityImages.sportsBar), blurb: "Catch the big match with friends and neighbours. A relaxed spot to unwind whenever the game is on." },
  { title: "Restaurant", category: "Dining", icon: UtensilsCrossed, ...pic(facilityImages.restaurant), blurb: "Sit down for a proper meal without leaving the community. Easy dinners and family get-togethers, close to home." },
  { title: "Virtual Gaming Zone", category: "Leisure", icon: Gamepad2, ...pic(facilityImages.gaming), blurb: "Games and friendly competition for every age group. A fun option when the weather says stay in." },
  { title: "Sand Pit & Rock Climbing Wall", category: "Kids", icon: Mountain, ...pic(facilityImages.climbing), blurb: "Dig, climb and explore. A hands-on play zone that lets kids burn off energy and build confidence." },
  { title: "Cafe", category: "Dining", icon: Coffee, ...pic(facilityImages.cafe), blurb: "Coffee, snacks and easy conversation a few steps from home. A relaxed meeting point for the whole community." },
  { title: "Amphitheater", category: "Leisure", icon: Theater, ...pic(facilityImages.amphitheater), blurb: "An open-air stage for festivals, performances and evenings together. Where the community gathers to celebrate." },
  { title: "Lounge", category: "Leisure", icon: Sofa, ...pic(facilityImages.lounge), blurb: "A comfortable place to relax, read or catch up. Meet neighbours or simply enjoy a quiet moment of your own." },
  { title: "Kid's Play Area", category: "Kids", icon: Shapes, ...pic(facilityImages.kidsPlay), blurb: "Open space for children to run, play and make friends. A shared spot where childhood happens outdoors." },
  { title: "Lily Pond & Seating", category: "Green", icon: Droplets, ...pic(facilityImages.lilyPond), blurb: "Sit by the water and let the day slow down. A peaceful corner of lawns, shade and lilies to rest in." },
  { title: "Badminton Court", category: "Sports", icon: Feather, ...pic(facilityImages.badminton), blurb: "Quick doubles after work or a weekend match with family. Easy to join, whatever your level." },
  { title: "Half Basketball Court", category: "Sports", icon: Trophy, ...pic(facilityImages.basketball), blurb: "Shoot hoops, practise your jump shot or run a pickup game. A casual court for neighbours and young players." },
  { title: "Skating Rink", category: "Sports", icon: Snowflake, ...pic(facilityImages.skating), blurb: "Room to glide, spin and learn for young skaters. A fun way to stay active and outdoors." },
  { title: "Tennis Court", category: "Sports", icon: CircleDot, ...pic(facilityImages.tennis), blurb: "Serve, rally and repeat in the open air. A proper court for weekend games and regular practice." },
  { title: "Cricket Pitch", category: "Sports", icon: Goal, ...pic(facilityImages.cricket), blurb: "Weekend matches, right at home. Gather a team from the neighbourhood and play until the light fades." },
  { title: "Reflexology", category: "Wellness", icon: Hand, ...pic(facilityImages.reflexology), blurb: "A space to unwind and restore tired feet and body. A slow, mindful pause in the middle of a busy week." },
  { title: "Outdoor Exercise Zone", category: "Fitness", icon: Activity, ...pic(facilityImages.outdoorFitness), blurb: "Open-air equipment for a workout in the fresh air. Train among the greens at your own pace." },
  { title: "Running Track", category: "Fitness", icon: Footprints, ...pic(facilityImages.runningTrack), blurb: "Lap after lap in the open air. A dedicated track for morning runs, evening walks and everything between." },
  { title: "Barbeque Zone", category: "Leisure", icon: Flame, ...pic(facilityImages.barbecue), blurb: "Grill, gather and enjoy long evenings outdoors. Made for birthdays, festivals and weekend get-togethers." },
];

export const services: Amenity[] = [
  { title: "Preschool / Day Care", category: "Service", icon: GraduationCap, ...pic(facilityImages.preschool), blurb: "Early learning and day care within the community. Convenient for young families with little ones close to home." },
  { title: "Grocery Store with Home Delivery", category: "Service", icon: ShoppingBasket, ...pic(facilityImages.grocery), blurb: "Daily essentials on the premises, delivered to your door when you need them. One less errand in a busy day." },
  { title: "Shuttle Service", category: "Service", icon: Bus, ...pic(facilityImages.shuttle), blurb: "A community shuttle for everyday convenience. One more way the community makes daily life easier." },
  { title: "Multi Level Security Check", category: "Service", icon: ShieldCheck, ...pic(facilityImages.security), blurb: "Multiple layers of security screening across the community. A calmer, more secure feel for residents and visitors." },
  { title: "Facility Management", category: "Service", icon: Wrench, ...pic(facilityImages.facilityManagement), blurb: "A diligent on-site team ready to help on request. A simple phone call takes care of what you need." },
  { title: "24/7 Emergency Vehicle", category: "Service", icon: Siren, ...pic(facilityImages.emergencyVehicle), blurb: "An emergency vehicle on standby around the clock. Added peace of mind for every household." },
];

export const greenLiving: Amenity[] = [
  { title: "Rainwater Harvesting", category: "Green", icon: CloudRain, ...pic(facilityImages.rainwater), blurb: "Rainwater from roofs and paved areas is collected to recharge the ground water. A quiet way the community gives back." },
  { title: "Waste Water Treatment", category: "Green", icon: Recycle, ...pic(facilityImages.wastewater), blurb: "Waste water is treated and reused for landscaping and for flushing. Less fresh water used, more green kept." },
  { title: "Rooftop Solar Panels", category: "Green", icon: Sun, ...pic(facilityImages.solar), blurb: "Solar panels on the roofs create and store sustainable energy. Part of the effort to keep the carbon footprint low." },
];