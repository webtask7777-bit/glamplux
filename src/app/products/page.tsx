import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { allVariants } from "@/data/product-variants";
import TentTypeComparison from "@/components/TentTypeComparison";

export const metadata: Metadata = {
  title: "Products - GlampLux Safari Tents & Pavilions",
  description:
    "Browse GlampLux's full range — Safari Tents, XL flagship tents (Bastar Grand), compact boutique tents (Chitra), and open Baradari pavilions. Built for resorts, eco-stays, and luxury camping.",
};

type CatalogProduct = {
  slug: string;
  series: string;
  name: string;
  hindiName?: string;
  tagline: string;
  dimensions: string;
  area: string;
  ridgeHeight: string;
  wallHeight: string;
  price: number;
  description: string;
  highlights: string[];
  heroImage: string;
  accent: "forest" | "amber" | "rose" | "emerald";
  badge?: string;
};

const ACCENT: Record<CatalogProduct["accent"], { badgeBg: string; badgeText: string; btnBg: string; cardTint: string }> = {
  forest:  { badgeBg: "bg-forest/10",  badgeText: "text-forest",   btnBg: "bg-forest hover:bg-forest-light",   cardTint: "from-forest/10 to-brown/10" },
  amber:   { badgeBg: "bg-amber-100",  badgeText: "text-amber-700", btnBg: "bg-amber-500 hover:bg-amber-400 !text-charcoal", cardTint: "from-amber-100 to-amber-50" },
  rose:    { badgeBg: "bg-rose-100",   badgeText: "text-rose-700", btnBg: "bg-rose-500 hover:bg-rose-400",     cardTint: "from-rose-100 to-rose-50" },
  emerald: { badgeBg: "bg-emerald-100", badgeText: "text-emerald-700", btnBg: "bg-emerald-500 hover:bg-emerald-400", cardTint: "from-emerald-100 to-emerald-50" },
};

// Legacy BOM-backed tents
const legacyProducts: CatalogProduct[] = [
  {
    slug: "safari-tent-d2-series",
    series: "D2 Series",
    name: "Safari Tent D2 Series",
    tagline: "The 3D Explorer",
    dimensions: "5m × 7m",
    area: "35 sq m",
    ridgeHeight: "4.3m",
    wallHeight: "1.7m",
    price: 250000,
    description:
      "Our flagship safari tent with a fully interactive 3D model — inspect every bolt, seam, and structural joint. Complete BOM, installation guide, and ROI calculator included.",
    highlights: ["Interactive 3D model", "50+ inspectable parts", "Full BOM & install guide", "Live price estimator"],
    heroImage: "/tent-hero-200.png",
    accent: "forest",
    badge: "Most Popular",
  },
  {
    slug: "safari-tent-b-series",
    series: "B Series",
    name: "Safari Tent B Series",
    tagline: "Compact Premium",
    dimensions: "5m × 7m",
    area: "35 sq m",
    ridgeHeight: "4.3m",
    wallHeight: "1.7m",
    price: 250000,
    description:
      "Our original compact safari tent — ideal for boutique glamping resorts. Premium wood frame, waterproof canvas, and modular assembly.",
    highlights: ["35 sq m carpet area", "4-frame structure", "500 GSM canvas", "Full BOM included"],
    heroImage: "/tent-hero-155.png",
    accent: "forest",
  },
];

// Extract a display-friendly short unit from strings like "6000 mm (6 m)" → "6m"
// or "2000 mm (2.0 m · open sides)" → "2.0m"
const shortDim = (s: string): string => {
  const paren = s.match(/\(([^)]+)\)/);
  if (paren) {
    const inner = paren[1].split("·")[0].trim(); // drop any trailing " · note"
    return inner.replace(/\s+/g, "");             // "6 m" → "6m"
  }
  return s;
};

// Build new variant products from shared data
const variantProducts: CatalogProduct[] = allVariants.map((v) => ({
  slug: v.slug,
  series: v.series,
  name: v.name,
  hindiName: v.hindiName,
  tagline: v.tagline,
  dimensions: `${shortDim(v.dimensions.width)} × ${shortDim(v.dimensions.length)}`,
  area: v.dimensions.carpetArea,
  ridgeHeight: shortDim(v.dimensions.ridgeHeight),
  wallHeight: shortDim(v.dimensions.wallHeight),
  price: v.price.discounted,
  description: v.shortDescription,
  highlights: v.highlights.slice(0, 4),
  heroImage: v.heroImage,
  accent: v.accentColor === "amber" ? "amber" : v.accentColor === "rose" ? "rose" : "emerald",
  badge: v.slug === "baradari-pavilion" ? "New" : v.slug === "bastar-grand" ? "XL Flagship" : undefined,
}));

const products: CatalogProduct[] = [...legacyProducts, ...variantProducts];

export default function ProductsPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-forest to-forest-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex items-center gap-2 mb-4">
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">Home</Link>
            <span className="text-white/40">/</span>
            <span className="text-sm">Products</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-4">Our Full Range</h1>
              <p className="text-lg text-white/80 max-w-2xl">
                From compact honeymoon tents to XL resort flagships and open Mughal-inspired pavilions. Every structure is engineered for the real Indian operating environment — monsoon, dust, heat, and long-term resort use.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs uppercase tracking-wider bg-white/10 border border-white/20 rounded-full px-4 py-2">
                {products.length} products
              </span>
              <span className="text-xs uppercase tracking-wider bg-white/10 border border-white/20 rounded-full px-4 py-2">
                Pan-India shipping
              </span>
              <span className="text-xs uppercase tracking-wider bg-white/10 border border-white/20 rounded-full px-4 py-2">
                Bulk discounts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Filter-row visual (static, decorative) */}
        <div className="flex flex-wrap gap-2 mb-10">
          <span className="bg-charcoal text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-full">
            All ({products.length})
          </span>
          <span className="bg-white border border-sand text-charcoal-light text-xs font-medium uppercase tracking-wider px-4 py-2 rounded-full">
            Tents
          </span>
          <span className="bg-white border border-sand text-charcoal-light text-xs font-medium uppercase tracking-wider px-4 py-2 rounded-full">
            Pavilions
          </span>
          <span className="bg-white border border-sand text-charcoal-light text-xs font-medium uppercase tracking-wider px-4 py-2 rounded-full">
            Compact
          </span>
          <span className="bg-white border border-sand text-charcoal-light text-xs font-medium uppercase tracking-wider px-4 py-2 rounded-full">
            XL
          </span>
        </div>

        {/* Tent type comparison — buyer education before the product grid */}
        <div className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
              Which tent type is right for you?
            </h2>
            <p className="text-charcoal-light max-w-2xl">
              Four glamping structures dominate the Indian resort market. Here&apos;s how they compare — and why we build Safari Tents for the jungle, hill, and beach use case.
            </p>
          </div>
          <TentTypeComparison />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => {
            const accent = ACCENT[p.accent];
            return (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                className="group bg-white rounded-2xl shadow-md overflow-hidden border border-sand/50 hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col"
              >
                {/* Hero image */}
                <div className={`relative h-52 bg-gradient-to-br ${accent.cardTint} overflow-hidden`}>
                  <Image
                    src={p.heroImage}
                    alt={p.name}
                    fill
                    className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/30 via-transparent to-transparent" />
                  {p.badge && (
                    <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-charcoal text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-md">
                      {p.badge}
                    </span>
                  )}
                </div>

                {/* Card content */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${accent.badgeBg} ${accent.badgeText}`}>
                      {p.series}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-charcoal/5 text-charcoal-light px-2.5 py-1 rounded-full">
                      {p.tagline}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-charcoal leading-tight">
                    {p.name}
                  </h2>
                  {p.hindiName && (
                    <div className="text-sm text-charcoal-light/80 font-medium mb-2">
                      {p.hindiName}
                    </div>
                  )}
                  <p className="text-sm text-charcoal-light mb-4 leading-relaxed line-clamp-3">
                    {p.description}
                  </p>

                  {/* Spec row */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-charcoal-light mb-4">
                    <span className="bg-cream border border-sand/50 rounded-full px-2.5 py-1">{p.dimensions}</span>
                    <span className="bg-cream border border-sand/50 rounded-full px-2.5 py-1">{p.area}</span>
                    <span className="bg-cream border border-sand/50 rounded-full px-2.5 py-1">Ridge {p.ridgeHeight}</span>
                  </div>

                  {/* Highlights */}
                  <ul className="space-y-1 text-xs text-charcoal-light mb-4 flex-1">
                    {p.highlights.slice(0, 3).map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-forest/60 shrink-0" />
                        {h}
                      </li>
                    ))}
                  </ul>

                  {/* Price + CTA */}
                  <div className="flex items-center justify-between pt-4 border-t border-sand/50">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-charcoal-light font-medium">
                        Starting at
                      </div>
                      <span className="text-xl font-bold text-charcoal">
                        {"\u20B9"}{(p.price / 100000).toFixed(2)}L
                      </span>
                    </div>
                    <span className={`${accent.btnBg} text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors`}>
                      View Details →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-sand/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-3">Need a Custom Size or Hybrid?</h2>
          <p className="text-charcoal-light max-w-md mx-auto mb-6">
            We custom-build safari tents and open pavilions to your exact dimensions. Contact us for bulk pricing, OEM, and white-label options.
          </p>
          <Link
            href="/installation"
            className="inline-flex items-center bg-forest hover:bg-forest-light text-white font-semibold px-8 py-4 rounded-xl transition-colors"
          >
            View Installation Guide
          </Link>
        </div>
      </section>
    </div>
  );
}
