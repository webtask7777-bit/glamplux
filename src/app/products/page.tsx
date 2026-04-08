import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products - GlampLux Safari Tents",
  description:
    "Browse our complete range of premium safari tents. B Series, D2 Series and more — designed for glamping resorts, eco-stays, and luxury camping.",
};

const products = [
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
      "Our flagship compact safari tent — ideal for boutique glamping resorts. Premium wood frame, waterproof canvas, and modular assembly.",
    highlights: ["35 sq m carpet area", "4-frame structure", "Weatherproof 500 GSM canvas", "Full BOM included"],
  },
  {
    slug: "safari-tent-d2-series",
    series: "D2 Series",
    name: "Safari Tent D2 Series",
    tagline: "Spacious Luxury",
    dimensions: "8.53m × 4.26m",
    area: "36 sq m",
    ridgeHeight: "3.65m",
    wallHeight: "1.8m",
    price: 275000,
    description:
      "Our larger safari tent with interactive 3D model and detailed BOM from manufacturing guide. Perfect for premium resort installations.",
    highlights: ["36 sq m carpet area", "Interactive 3D model", "Manufacturing guide BOM", "3-way & 4-way connectors"],
  },
];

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
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Safari Tents</h1>
          <p className="text-lg text-white/80 max-w-xl">
            Premium glamping tents built with solid wood frames, weatherproof canvas, and engineered metal connectors. Made for Indian resorts and eco-tourism.
          </p>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {products.map((p) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className="group bg-white rounded-2xl shadow-lg overflow-hidden border border-sand/50 hover:shadow-xl transition-all hover:-translate-y-1"
            >
              {/* Card Image Area */}
              <div className="bg-gradient-to-br from-forest/10 to-brown/10 p-10 flex items-center justify-center h-56">
                <svg
                  className="w-36 h-36 text-forest/30 group-hover:text-forest/50 transition-colors"
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <polygon points="50,10 90,70 10,70" />
                  <line x1="50" y1="10" x2="50" y2="70" />
                  <line x1="10" y1="70" x2="90" y2="70" />
                  <rect x="30" y="70" width="40" height="20" />
                  <line x1="20" y1="70" x2="5" y2="90" />
                  <line x1="80" y1="70" x2="95" y2="90" />
                  <line x1="5" y1="90" x2="95" y2="90" />
                </svg>
              </div>

              {/* Card Content */}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-medium bg-forest/10 text-forest px-2.5 py-1 rounded-full">
                    {p.series}
                  </span>
                  <span className="text-xs font-medium bg-brown/10 text-brown px-2.5 py-1 rounded-full">
                    {p.tagline}
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-charcoal mb-2">{p.name}</h2>
                <p className="text-sm text-charcoal-light mb-4 leading-relaxed">{p.description}</p>

                {/* Specs Row */}
                <div className="flex flex-wrap gap-4 text-xs text-charcoal-light mb-4">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
                    </svg>
                    {p.dimensions}
                  </span>
                  <span>{p.area}</span>
                  <span>Ridge: {p.ridgeHeight}</span>
                  <span>Wall: {p.wallHeight}</span>
                </div>

                {/* Highlights */}
                <ul className="grid grid-cols-2 gap-1.5 text-xs text-charcoal-light mb-5">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-forest/60 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>

                {/* Price + CTA */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-charcoal">
                      {"\u20B9"}{(p.price / 100000).toFixed(1)}L
                    </span>
                    <span className="text-xs text-charcoal-light ml-1">onwards</span>
                  </div>
                  <span className="bg-forest group-hover:bg-forest-light text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors">
                    View Details
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-sand/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-3">Need a Custom Size?</h2>
          <p className="text-charcoal-light max-w-md mx-auto mb-6">
            We manufacture safari tents in custom dimensions for your resort. Contact us for bulk pricing and OEM options.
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
