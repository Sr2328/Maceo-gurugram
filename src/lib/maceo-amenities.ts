/* Source: developer's official TARC Maceo page (tarc.in/tarc-maceo), "Life at TARC Maceo",
   "Services" and "Embrace the green living" sections. Titles and facts come from there;
   the short blurbs are light marketing copy – edit freely. */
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

export type Amenity = {
  title: string;
  category: string;
  /** Two short sentences: shown on the card and in full when it is revealed. */
  blurb: string;
  icon: LucideIcon;
  /** Photo shown on hover / tap. Drop the file in /public/amenities (see README.txt there).
      If it is missing, the card shows a coloured fallback with the icon instead. */
  image: string;
};

export const amenityImageFolder = "/amenities";

const slugify = (title: string) =>
  title
    .replace(/[A-Z]/g, (char) => char.toLowerCase())
    .replace(/['’]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

type Base = {
  title: string;
  category: string;
  blurb: string;
  icon: LucideIcon;
};
const withImage = (list: Base[]): Amenity[] =>
  list.map((item) => ({ ...item, image: `${amenityImageFolder}/${slugify(item.title)}.webp` }));

export const amenities: Amenity[] = withImage([
  { title: "Swimming Pool", category: "Water", icon: Waves, blurb: "Start the morning with laps or end the day with a slow float. A refreshing escape that sits right outside your door." },
  { title: "Gym", category: "Fitness", icon: Dumbbell, blurb: "Strength, cardio and everything in between, without the commute. Fit a workout around your day, whenever it suits you." },
  { title: "Yoga & Meditation Room", category: "Wellness", icon: Flower2, blurb: "A quiet room set aside to stretch, breathe and reset. Begin the day gently or wind down after a long one." },
  { title: "Toddlers Play Area", category: "Kids", icon: Baby, blurb: "A softer corner made for the youngest residents. Little ones play close by while parents stay within sight." },
  { title: "Squash Court", category: "Sports", icon: Target, blurb: "Fast rallies and quick games, a short walk from home. Settle a friendly rivalry without leaving the community." },
  { title: "Sports Bar", category: "Leisure", icon: Beer, blurb: "Catch the big match with friends and neighbours. A relaxed spot to unwind whenever the game is on." },
  { title: "Restaurant", category: "Dining", icon: UtensilsCrossed, blurb: "Sit down for a proper meal without leaving the community. Easy dinners and family get-togethers, close to home." },
  { title: "Virtual Gaming Zone", category: "Leisure", icon: Gamepad2, blurb: "Games and friendly competition for every age group. A fun option when the weather says stay in." },
  { title: "Sand Pit & Rock Climbing Wall", category: "Kids", icon: Mountain, blurb: "Dig, climb and explore. A hands-on play zone that lets kids burn off energy and build confidence." },
  { title: "Cafe", category: "Dining", icon: Coffee, blurb: "Coffee, snacks and easy conversation a few steps from home. A relaxed meeting point for the whole community." },
  { title: "Amphitheater", category: "Leisure", icon: Theater, blurb: "An open-air stage for festivals, performances and evenings together. Where the community gathers to celebrate." },
  { title: "Lounge", category: "Leisure", icon: Sofa, blurb: "A comfortable place to relax, read or catch up. Meet neighbours or simply enjoy a quiet moment of your own." },
  { title: "Kid's Play Area", category: "Kids", icon: Shapes, blurb: "Open space for children to run, play and make friends. A shared spot where childhood happens outdoors." },
  { title: "Lily Pond & Seating", category: "Green", icon: Droplets, blurb: "Sit by the water and let the day slow down. A peaceful corner of lawns, shade and lilies to rest in." },
  { title: "Badminton Court", category: "Sports", icon: Feather, blurb: "Quick doubles after work or a weekend match with family. Easy to join, whatever your level." },
  { title: "Half Basketball Court", category: "Sports", icon: Trophy, blurb: "Shoot hoops, practise your jump shot or run a pickup game. A casual court for neighbours and young players." },
  { title: "Skating Rink", category: "Sports", icon: Snowflake, blurb: "Room to glide, spin and learn for young skaters. A fun way to stay active and outdoors." },
  { title: "Tennis Court", category: "Sports", icon: CircleDot, blurb: "Serve, rally and repeat in the open air. A proper court for weekend games and regular practice." },
  { title: "Cricket Pitch", category: "Sports", icon: Goal, blurb: "Weekend matches, right at home. Gather a team from the neighbourhood and play until the light fades." },
  { title: "Reflexology", category: "Wellness", icon: Hand, blurb: "A space to unwind and restore tired feet and body. A slow, mindful pause in the middle of a busy week." },
  { title: "Outdoor Exercise Zone", category: "Fitness", icon: Activity, blurb: "Open-air equipment for a workout in the fresh air. Train among the greens at your own pace." },
  { title: "Running Track", category: "Fitness", icon: Footprints, blurb: "Lap after lap in the open air. A dedicated track for morning runs, evening walks and everything between." },
  { title: "Barbeque Zone", category: "Leisure", icon: Flame, blurb: "Grill, gather and enjoy long evenings outdoors. Made for birthdays, festivals and weekend get-togethers." },
]);

export const services: Amenity[] = withImage([
  { title: "Preschool / Day Care", category: "Service", icon: GraduationCap, blurb: "Early learning and day care within the community. Convenient for young families with little ones close to home." },
  { title: "Grocery Store with Home Delivery", category: "Service", icon: ShoppingBasket, blurb: "Daily essentials on the premises, delivered to your door when you need them. One less errand in a busy day." },
  { title: "Shuttle Service", category: "Service", icon: Bus, blurb: "A community shuttle for everyday convenience. One more way the community makes daily life easier." },
  { title: "Multi Level Security Check", category: "Service", icon: ShieldCheck, blurb: "Multiple layers of security screening across the community. A calmer, more secure feel for residents and visitors." },
  { title: "Facility Management", category: "Service", icon: Wrench, blurb: "A diligent on-site team ready to help on request. A simple phone call takes care of what you need." },
  { title: "24/7 Emergency Vehicle", category: "Service", icon: Siren, blurb: "An emergency vehicle on standby around the clock. Added peace of mind for every household." },
]);

export const greenLiving: Amenity[] = withImage([
  { title: "Rainwater Harvesting", category: "Green", icon: CloudRain, blurb: "Rainwater from roofs and paved areas is collected to recharge the ground water. A quiet way the community gives back." },
  { title: "Waste Water Treatment", category: "Green", icon: Recycle, blurb: "Waste water is treated and reused for landscaping and for flushing. Less fresh water used, more green kept." },
  { title: "Rooftop Solar Panels", category: "Green", icon: Sun, blurb: "Solar panels on the roofs create and store sustainable energy. Part of the effort to keep the carbon footprint low." },
]);
