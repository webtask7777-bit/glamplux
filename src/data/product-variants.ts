// Lightweight product catalog for the newer variants.
// Full BOM lives in safari-tent-d2-series.ts — these entries are marketing-layer only
// (hero content, specs, features, gallery, FAQs, pricing for the estimator).

export type ProductVariant = {
  slug: string;
  name: string;
  hindiName?: string;
  series: string;
  tagline: string;
  origin: string;
  heroBadges: string[];
  heroImage: string;
  gallery: { src: string; label: string }[];
  description: string;
  shortDescription: string;
  accentColor: "amber" | "emerald" | "rose" | "sky";
  price: { original: number; discounted: number };
  dimensions: {
    width: string;
    length: string;
    ridgeHeight: string;
    wallHeight: string;
    carpetArea: string;
  };
  capacity: string;
  assemblyTime: string;
  features: { title: string; description: string; icon: string }[];
  highlights: string[];
  inspirationHeading: string;
  inspirationBody: string;
  faqs: { question: string; answer: string }[];
  addons: { id: string; title: string; subtitle: string; price: number; icon: string }[];
  ctaHeading: string;
  ctaSub: string;
};

// ─────────────────────────────────────────────────────────────────
// BASTAR GRAND — Large resort flagship, inspired by Bastar tribal region
// ─────────────────────────────────────────────────────────────────
export const bastarGrand: ProductVariant = {
  slug: "bastar-grand",
  name: "Bastar Grand",
  hindiName: "बस्तर ग्रैंड",
  series: "XL Flagship",
  tagline: "The Resort Flagship",
  origin: "Inspired by Bastar, Chhattisgarh",
  heroBadges: ["XL Flagship", "54 sq m", "5-Star Resort Grade"],
  heroImage: "/tent-hero-200.png",
  gallery: [
    { src: "/tent-hero-200.png", label: "Extended wraparound porch" },
    { src: "/tent-hero-162.png", label: "Oak frame structure" },
    { src: "/tent-hero-155.png", label: "Interior suite layout" },
    { src: "/tent-hero-122.png", label: "Evening ambient lighting" },
  ],
  description:
    "Bastar Grand is our XL flagship safari tent — 6m × 9m of usable space, built for premium resort chains and luxury eco-destinations. Inspired by the tribal architecture of Bastar, it pairs massive interior volume with extended wraparound porches, double-height ceilings, and premium-grade oak framing. This is the tent guests brag about on Instagram.",
  shortDescription:
    "Our XL flagship — 54 sq m of luxury. Extended porches, double-height ceilings, premium oak frame. Built for 5-star resorts.",
  accentColor: "amber",
  price: { original: 525000, discounted: 450000 },
  dimensions: {
    width: "6000 mm (6 m)",
    length: "9000 mm (9 m)",
    ridgeHeight: "5200 mm (5.2 m)",
    wallHeight: "2000 mm (2.0 m)",
    carpetArea: "54 sq m",
  },
  capacity: "Up to 4 guests · King bed + daybed",
  assemblyTime: "10–12 hours · 4–5 person crew",
  features: [
    {
      title: "XL Interior Volume",
      description:
        "54 sq m carpet area, 5.2m ridge height. Room for king bed, daybed, lounge zone, and walk-in wardrobe.",
      icon: "space",
    },
    {
      title: "Premium Oak Framing",
      description:
        "110mm treated oak beams and rafters. Rated for 100 km/h winds and monsoon downpours.",
      icon: "wood",
    },
    {
      title: "Wraparound Porch",
      description:
        "2m extended porch on 3 sides — perfect for outdoor dining, morning yoga, or private lounging.",
      icon: "shield",
    },
    {
      title: "5-Star Finishes",
      description:
        "Brass hardware, 500 GSM PU-coated canvas, double-stitched seams, inner poly-cotton liner included.",
      icon: "tool",
    },
  ],
  highlights: [
    "54 sq m carpet area",
    "2m wraparound porch",
    "Oak + brass hardware",
    "500 GSM PU canvas",
    "Inner poly-cotton liner",
    "100 km/h wind-rated",
  ],
  inspirationHeading: "Inspired by Bastar",
  inspirationBody:
    "The tribal communities of Bastar, Chhattisgarh, have built grand community shelters from timber and thatch for centuries. The Bastar Grand honours that tradition — a large, open-hearted structure that welcomes guests into a space built for gathering, feasting, and story-telling.",
  faqs: [
    {
      question: "How many guests does Bastar Grand comfortably host?",
      answer:
        "Up to 4 adults with a king bed + daybed configuration, or a family of 4–6 with a customized interior layout. The 54 sq m floor area comfortably fits a bedroom zone, lounge, and walk-in wardrobe.",
    },
    {
      question: "Is it monsoon-proof?",
      answer:
        "Yes. 500 GSM PU-coated canvas with sealed double-stitched seams, brass grommets, and a premium drip-edge valance. Rated for 100 km/h winds and heavy monsoon conditions.",
    },
    {
      question: "Can the porch be enclosed later?",
      answer:
        "Yes — optional canvas walls and zip-in PVC windows convert the wraparound porch into a conservatory-style lounge for cooler months.",
    },
    {
      question: "What's the assembly time?",
      answer:
        "10–12 hours with a 4–5 person crew. All parts are modular, labelled, and come with a detailed installation manual.",
    },
  ],
  addons: [
    { id: "king-suite", title: "King Suite Furniture", subtitle: "King bed, daybed, wardrobe, dresser, lounge", price: 145000, icon: "◉" },
    { id: "bathroom-pod", title: "Ensuite Bathroom Pod", subtitle: "Shower + toilet + vanity prefab unit", price: 125000, icon: "◊" },
    { id: "wraparound-deck", title: "Wraparound Wooden Deck", subtitle: "40cm raised timber on 3 sides", price: 85000, icon: "▦" },
    { id: "ac", title: "Split AC + Power Package", subtitle: "1.5 ton inverter AC, wiring, lighting", price: 55000, icon: "◈" },
  ],
  ctaHeading: "Build a resort guests talk about.",
  ctaSub:
    "Bulk pricing from 3+ tents. Site consultation, custom dimensions, and pan-India installation support included.",
};

// ─────────────────────────────────────────────────────────────────
// CHITRA BOUTIQUE — Compact honeymoon tent
// ─────────────────────────────────────────────────────────────────
export const chitraBoutique: ProductVariant = {
  slug: "chitra-boutique",
  name: "Chitra Boutique",
  hindiName: "चित्रा बुटीक",
  series: "Compact",
  tagline: "The Honeymoon Suite",
  origin: "Inspired by Chitrakoot hill country",
  heroBadges: ["Compact", "20 sq m", "Couples Retreat"],
  heroImage: "/tent-hero-155.png",
  gallery: [
    { src: "/tent-hero-155.png", label: "Cozy bedroom nook" },
    { src: "/tent-hero-122.png", label: "Private balcony" },
    { src: "/tent-hero-200.png", label: "Sunset-facing window" },
    { src: "/tent-hero-162.png", label: "Compact footprint" },
  ],
  description:
    "Chitra Boutique is our smallest, most intimate tent — 4m × 5m of cozy luxury built for couples, honeymoon suites, and boutique hill-station retreats. Inspired by the serene landscapes of Chitrakoot, it pairs a compact footprint with a rich, painterly interior. Every inch is curated: a queen bed, a reading nook, a sunset-facing bay window.",
  shortDescription:
    "Intimate 20 sq m boutique tent — couples retreat. Cozy interior, quick assembly, hill-station ready.",
  accentColor: "rose",
  price: { original: 195000, discounted: 175000 },
  dimensions: {
    width: "4000 mm (4 m)",
    length: "5000 mm (5 m)",
    ridgeHeight: "3200 mm (3.2 m)",
    wallHeight: "1600 mm (1.6 m)",
    carpetArea: "20 sq m",
  },
  capacity: "2 guests · Queen bed",
  assemblyTime: "4 hours · 2–3 person crew",
  features: [
    {
      title: "Compact Footprint",
      description:
        "20 sq m — fits tight hill-station plots, terraced farms, and backyard glamping setups.",
      icon: "space",
    },
    {
      title: "Cozy Interior Design",
      description:
        "Queen bed nook, reading corner, sunset-facing bay window. Pre-wired for ambient lighting.",
      icon: "wood",
    },
    {
      title: "4-Hour Assembly",
      description:
        "2–3 person crew can set up in half a day. Lightweight 80mm pine frame, colour-coded parts.",
      icon: "tool",
    },
    {
      title: "All-Weather Canvas",
      description:
        "360 GSM PU-coated cotton canvas with PU seam tape — breathable, waterproof, quiet in rain.",
      icon: "shield",
    },
  ],
  highlights: [
    "20 sq m carpet area",
    "Queen bed included",
    "4-hour assembly",
    "Hill-station ready",
    "360 GSM canvas",
    "2-person capacity",
  ],
  inspirationHeading: "Inspired by Chitrakoot",
  inspirationBody:
    "Chitrakoot — the 'hill of many paintings' — is a place of quiet ghats, forest temples, and riverside retreats. Chitra Boutique captures that intimacy in tent form: small enough to feel private, detailed enough to feel crafted.",
  faqs: [
    {
      question: "Is it suitable for hill stations?",
      answer:
        "Yes — the compact footprint and lightweight frame make it perfect for sloped or terraced plots. Pine frame handles cold weather well.",
    },
    {
      question: "Can I add a bathroom?",
      answer:
        "We recommend a separate ensuite bathroom pod (sold as an add-on) positioned behind the tent, since the 20 sq m interior is dedicated to the bedroom/lounge zone.",
    },
    {
      question: "How many guests?",
      answer:
        "Designed for 2 adults. With a rollaway cot add-on, can accommodate 2 adults + 1 child.",
    },
    {
      question: "How long does it last?",
      answer:
        "With proper care, 8–10 years. Treated pine frame and PU canvas are designed for Indian seasons.",
    },
  ],
  addons: [
    { id: "couples-suite", title: "Couples Suite Furniture", subtitle: "Queen bed, nightstands, reading chair, rug", price: 55000, icon: "◉" },
    { id: "balcony-deck", title: "Private Balcony Deck", subtitle: "Small raised timber deck with railing", price: 28000, icon: "▦" },
    { id: "bath-pod", title: "Ensuite Bathroom Pod", subtitle: "Shower + toilet + vanity prefab unit", price: 95000, icon: "◊" },
    { id: "ambient-lights", title: "Ambient Lighting Kit", subtitle: "Warm LED string lights + dimmer", price: 8500, icon: "◈" },
  ],
  ctaHeading: "Give couples an unforgettable weekend.",
  ctaSub:
    "Perfect for boutique hill-station stays, farm B&Bs, and honeymoon destinations. Starting at just ₹1,75,000.",
};

// ─────────────────────────────────────────────────────────────────
// BARADARI PAVILION — 12-arch open pavilion (NOT a tent, a lounge structure)
// ─────────────────────────────────────────────────────────────────
export const baradariPavilion: ProductVariant = {
  slug: "baradari-pavilion",
  name: "Baradari Pavilion",
  hindiName: "बारादरी पैविलियन",
  series: "Open Pavilion",
  tagline: "The Open-Air Lounge",
  origin: "Inspired by Mughal Baradaris",
  heroBadges: ["New", "12 Arches", "Open Pavilion"],
  heroImage: "/tent-hero-162.png",
  gallery: [
    { src: "/tent-hero-162.png", label: "12-arch open pavilion" },
    { src: "/tent-hero-200.png", label: "Evening event setup" },
    { src: "/tent-hero-122.png", label: "Morning yoga use" },
    { src: "/tent-hero-155.png", label: "Private bar integration" },
  ],
  description:
    "Baradari Pavilion is something entirely new — not a tent, but a 12-arched open pavilion inspired by the Mughal Baradaris of Lucknow, Delhi, and Hyderabad. Built for resort dining areas, yoga decks, reception halls, and poolside lounges. Twelve wooden arches support a vented tensile roof, with retractable canvas curtains on all sides for weather flexibility.",
  shortDescription:
    "12-arched open pavilion inspired by Mughal Baradaris. For dining, yoga, events, poolside lounges. A first-of-its-kind product.",
  accentColor: "emerald",
  price: { original: 375000, discounted: 325000 },
  dimensions: {
    width: "6000 mm (6 m)",
    length: "6000 mm (6 m)",
    ridgeHeight: "4500 mm (4.5 m)",
    wallHeight: "2400 mm (2.4 m · open sides)",
    carpetArea: "36 sq m",
  },
  capacity: "Seats 24 · Yoga class of 16",
  assemblyTime: "8 hours · 4 person crew",
  features: [
    {
      title: "12-Arch Open Design",
      description:
        "Twelve wooden arches on four sides — 3 per side — create an airy pavilion with unobstructed views on all sides.",
      icon: "space",
    },
    {
      title: "Retractable Canvas Curtains",
      description:
        "Full curtain system on all 4 sides — open for sunny days, closed for evening events, or monsoon seclusion.",
      icon: "shield",
    },
    {
      title: "Multi-Use Flexibility",
      description:
        "Configure as a dining pavilion, yoga deck, reception hall, poolside lounge, or bar — all in the same structure.",
      icon: "tool",
    },
    {
      title: "Heritage Aesthetic",
      description:
        "Arched silhouette inspired by Lucknow's Rumi Darwaza and the Mughal Baradari tradition. Instantly photogenic.",
      icon: "wood",
    },
  ],
  highlights: [
    "36 sq m covered area",
    "12 wooden arches",
    "Retractable curtains",
    "Seats 24 dining",
    "Yoga class of 16",
    "Bar-ready optional",
  ],
  inspirationHeading: "Inspired by Mughal Baradaris",
  inspirationBody:
    "A 'Baradari' (literally 'twelve doors') was a Mughal garden pavilion built with twelve open arches — three on each side — allowing breezes to flow through from every direction. Built for music, poetry, and royal leisure in places like Lucknow, Delhi, and Hyderabad. Baradari Pavilion brings that open-air tradition to modern resorts.",
  faqs: [
    {
      question: "Is this a tent or a pavilion?",
      answer:
        "It's an open-sided wooden pavilion — not a tent. The 12 arches form the structure, and canvas appears only on the roof and as optional retractable side curtains. Think of it as a permanent garden pavilion you can also close when needed.",
    },
    {
      question: "What are the most common use cases?",
      answer:
        "Resort dining pavilions, yoga/meditation decks, wedding reception halls, poolside bars, and outdoor event spaces. Our clients have also used it as a spa waiting lounge and open-air library.",
    },
    {
      question: "Is it weather-proof?",
      answer:
        "The vented tensile roof handles rain and sun. With retractable curtains deployed, it's protected on all sides. For permanent year-round use in heavy monsoon areas, we recommend the optional weather-upgrade package.",
    },
    {
      question: "Can I add a bar counter or stage?",
      answer:
        "Yes. Optional integrated bar counter (marble top, 3m length) and a modular raised platform (for a band or yoga instructor) are available as add-ons.",
    },
  ],
  addons: [
    { id: "bar-counter", title: "Marble Bar Counter", subtitle: "3m marble-top counter with storage", price: 75000, icon: "◊" },
    { id: "event-deck", title: "Raised Event Platform", subtitle: "Modular 4×4m wooden stage/deck", price: 48000, icon: "▦" },
    { id: "seating-set", title: "Dining Set (24 seats)", subtitle: "6 tables + 24 teak chairs", price: 115000, icon: "◉" },
    { id: "lighting-kit", title: "Heritage Lighting Kit", subtitle: "12 arched brass lanterns + dimmer", price: 32000, icon: "◈" },
  ],
  ctaHeading: "Turn your lawn into a heritage pavilion.",
  ctaSub:
    "The first-of-its-kind open pavilion designed for Indian resorts. Ships in 4 weeks, installed in a day.",
};

export const productVariants: Record<string, ProductVariant> = {
  "bastar-grand": bastarGrand,
  "chitra-boutique": chitraBoutique,
  "baradari-pavilion": baradariPavilion,
};

export const allVariants: ProductVariant[] = [bastarGrand, chitraBoutique, baradariPavilion];
