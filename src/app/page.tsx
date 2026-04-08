import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { product } from "@/data/safari-tent-b-series";

const featureIcons: Record<string, React.ReactNode> = {
  wood: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path d="M4 20h16M8 20V10m8 10V10M6 10h12l-6-7-6 7z" />
    </svg>
  ),
  shield: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  tool: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path d="M11.42 15.17l-5.73 5.73a2 2 0 01-2.83 0l-.17-.17a2 2 0 010-2.83l5.73-5.73M19.66 8.34a2 2 0 010 2.83l-1.42 1.41a2 2 0 01-2.83 0l-2.83-2.83a2 2 0 010-2.83l1.42-1.41a2 2 0 012.83 0l2.83 2.83z" />
    </svg>
  ),
  space: (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
    </svg>
  ),
};

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-forest to-forest-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm bg-white/15 px-3 py-1 rounded-full">
                Premium Glamping
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Luxury Meets
              <br />
              <span className="text-sand">Wilderness</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/80 leading-relaxed mb-8 max-w-lg">
              GlampLux safari tents bring 5-star comfort to the great outdoors.
              Premium wood frames, weatherproof design, and effortless assembly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/products/safari-tent-b-series"
                className="inline-flex items-center justify-center bg-brown hover:bg-brown-light text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg"
              >
                Explore Safari Tent B Series
              </Link>
              <Link
                href="/installation"
                className="inline-flex items-center justify-center border-2 border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-4 rounded-xl transition-colors"
              >
                Installation Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Product */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
            Featured Product
          </h2>
          <p className="text-charcoal-light max-w-md mx-auto">
            Our flagship safari tent, designed for India&apos;s leading glamping
            resorts and eco-tourism destinations.
          </p>
        </div>
        <div className="max-w-sm mx-auto">
          <ProductCard />
        </div>
      </section>

      {/* Features */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
              Why GlampLux?
            </h2>
            <p className="text-charcoal-light max-w-md mx-auto">
              Every tent is engineered for durability, aesthetics, and ease of
              setup.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {product.features.map((feature) => (
              <div
                key={feature.title}
                className="text-center p-6 rounded-xl bg-cream hover:bg-cream-dark transition-colors"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-forest/10 text-forest mb-4">
                  {featureIcons[feature.icon]}
                </div>
                <h3 className="font-bold text-charcoal mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-charcoal-light leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
            Perfect For
          </h2>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          {product.useCases.map((useCase) => (
            <span
              key={useCase}
              className="bg-white text-charcoal font-medium px-6 py-3 rounded-full shadow-sm border border-sand/50 text-sm"
            >
              {useCase}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brown to-brown-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Build Your Glamping Site?
          </h2>
          <p className="text-white/80 max-w-md mx-auto mb-8">
            Download the complete Bill of Materials and product catalog to start
            planning your project.
          </p>
          <Link
            href="/products/safari-tent-b-series#downloads"
            className="inline-flex items-center justify-center bg-white text-brown font-semibold px-8 py-4 rounded-xl hover:bg-cream transition-colors text-lg"
          >
            Download BOM & Catalog
          </Link>
        </div>
      </section>
    </div>
  );
}
