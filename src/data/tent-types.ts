// 4-tent-type comparison data — used by TentTypeComparison.tsx on /products.
// Static export only (matches the convention in src/data/product-variants.ts).
// Update copy here; the component re-renders automatically.

export type TentTypeRow = {
  name: string;            // "Geodesic Dome" | "Safari Tent" | "Bell Tent" | "LGSF Cottage"
  bestFor: string;         // primary use-case positioning
  lifespan: string;        // typical service life
  setupTime: string;       // first-time install time
  priceRange: string;      // approximate INR range, conservative
  windRating: string;      // star rating + km/h
  verdict: string;         // 1-line GlampLux take, ~14 words max
  isOurs: boolean;         // highlights the Safari Tent row in the UI
};

export const tentTypes: TentTypeRow[] = [
  {
    name: "Geodesic Dome",
    bestFor: "Modern Luxury / Windy Sites",
    lifespan: "8–12 Years",
    setupTime: "1–3 Days",
    priceRange: "₹3.5L – ₹8L",
    windRating: "★★★★★ (130+ km/h)",
    verdict: "Best for cold or wind-exposed sites; premium look but high import cost.",
    isOurs: false,
  },
  {
    name: "Safari Tent",
    bestFor: "Jungle / Forest Resorts",
    lifespan: "5–8 Years",
    setupTime: "3–5 Days",
    priceRange: "₹1.75L – ₹5L",
    windRating: "★★★★ (90 km/h)",
    verdict: "Our pick for Indian jungle, hill, and beach resorts — proven, repairable, ROI-friendly.",
    isOurs: true,
  },
  {
    name: "Bell Tent",
    bestFor: "Pop-up Glamping / Events",
    lifespan: "3–5 Years",
    setupTime: "< 1 Hour",
    priceRange: "₹35K – ₹90K",
    windRating: "★★ (60 km/h)",
    verdict: "Cheapest entry; great for events but short lifespan and limited amenities.",
    isOurs: false,
  },
  {
    name: "LGSF Cottage",
    bestFor: "Permanent Eco-Resorts",
    lifespan: "20+ Years",
    setupTime: "10–14 Days",
    priceRange: "₹8L – ₹25L",
    windRating: "★★★★★ (150+ km/h)",
    verdict: "True permanent build; highest cost & longest install — for full eco-villas only.",
    isOurs: false,
  },
];
