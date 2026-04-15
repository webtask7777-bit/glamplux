import Link from "next/link";
import Image from "next/image";
import { product } from "@/data/safari-tent-b-series";
import SpecsTable from "@/components/SpecsTable";
import DimensionDiagram from "@/components/DimensionDiagram";
import TentModel3DWrapper from "@/components/TentModel3DWrapper";
import ROICalculator from "@/components/ROICalculator";
import FAQSection from "@/components/FAQSection";
import SewingPlan from "@/components/SewingPlan";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Safari Tent B Series - GlampLux",
  description:
    "Premium 5m wide safari tent with wooden frame, waterproof roof, and modular assembly. View full specifications, dimensions, and download BOM.",
};

export default function SafariTentBSeries() {
  const discountPct = Math.round(
    (1 - product.price.discounted / product.price.original) * 100
  );

  return (
    <div className="pb-20 lg:pb-0">
      {/* ===================== STICKY MOBILE QUICK-BUY BAR ===================== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand/50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-charcoal-light font-medium">
              Starting at
            </span>
            <span className="text-xl font-bold text-charcoal leading-none">
              &#8377;{product.price.discounted.toLocaleString("en-IN")}
            </span>
          </div>
          <a
            href="#downloads"
            className="flex-1 max-w-[200px] inline-flex items-center justify-center bg-brown hover:bg-brown-light text-white font-semibold px-5 py-3 rounded-xl transition-colors text-sm shadow-lg"
          >
            Download BOM &rarr;
          </a>
        </div>
      </div>

      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/tent-hero-200.png"
            alt="Safari Tent B Series — Premium Glamping Tent"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/70 to-charcoal/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="flex items-center gap-2 mb-8">
            <Link href="/" className="text-sm text-white/50 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/30">/</span>
            <Link href="/products" className="text-sm text-white/50 hover:text-white transition-colors">
              Products
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-sm text-white/80">Safari Tent B Series</span>
          </div>

          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] uppercase tracking-widest font-semibold text-amber-300 border border-amber-300/40 px-4 py-1.5 rounded-full">
                B Series
              </span>
              <span className="text-[11px] uppercase tracking-widest font-semibold text-white/70 border border-white/20 px-4 py-1.5 rounded-full">
                Premium Collection
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              {product.name}
            </h1>
            <p className="text-lg text-white/70 leading-relaxed mb-8 max-w-xl">
              {product.description}
            </p>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-8">
              <span className="text-3xl sm:text-4xl font-bold text-white">
                &#8377;{product.price.discounted.toLocaleString("en-IN")}
              </span>
              <span className="text-lg text-white/40 line-through">
                &#8377;{product.price.original.toLocaleString("en-IN")}
              </span>
              <span className="text-sm font-medium text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full">
                {discountPct}% OFF
              </span>
            </div>

            {/* Spec pills */}
            <div className="flex flex-wrap gap-3 mb-8">
              {[
                { label: "Width", value: "5m" },
                { label: "Length", value: "7m" },
                { label: "Height", value: "4.3m" },
                { label: "Wall", value: "1.7m" },
                { label: "Area", value: "35 sq m" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2"
                >
                  <span className="text-sm font-bold text-white">{s.value}</span>
                  <span className="text-xs text-white/50">{s.label}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <a
                href="#downloads"
                className="inline-flex items-center justify-center bg-brown hover:bg-brown-light text-white font-semibold px-8 py-3.5 rounded-xl transition-colors text-base shadow-lg"
              >
                Download BOM &rarr;
              </a>
              <a
                href="#3d-explorer"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                  <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
                </svg>
                Explore in 3D
              </a>
              <a
                href="#roi"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base"
              >
                Calculate ROI
              </a>
            </div>

            {/* Trust strip */}
            <div className="flex flex-wrap items-center gap-5 text-white/50 text-sm">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Modular Assembly
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                360-500 GSM Canvas
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                3 Year Warranty
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3D Model */}
      <section id="3d-explorer" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
          Interactive 3D View
        </h2>
        <p className="text-charcoal-light mb-6">
          Explore the Safari Tent B Series in full 3D. Drag to rotate, scroll to zoom.
        </p>
        <TentModel3DWrapper />
      </section>

      {/* Dimensions Diagram */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-8">
          Dimensions & Drawing
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <DimensionDiagram />
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-sand/50">
              <h3 className="font-bold text-charcoal mb-4">Key Measurements</h3>
              <div className="space-y-3">
                {[
                  { label: "Overall Width", value: product.dimensions.width },
                  {
                    label: "Total Height (to Ridge)",
                    value: product.dimensions.height,
                  },
                  {
                    label: "Inner Wall Height",
                    value: product.dimensions.wallHeight,
                  },
                ].map((dim) => (
                  <div
                    key={dim.label}
                    className="flex items-center justify-between py-2 border-b border-sand/50 last:border-0"
                  >
                    <span className="text-charcoal-light">{dim.label}</span>
                    <span className="font-semibold text-charcoal">
                      {dim.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-sand/50">
              <h3 className="font-bold text-charcoal mb-4">
                GI Pipe Lengths (Inner Fabric)
              </h3>
              <div className="flex flex-wrap gap-2">
                {["1170 mm", "1500 mm", "1770 mm", "3080 mm", "3300 mm"].map(
                  (size) => (
                    <span
                      key={size}
                      className="bg-forest/10 text-forest font-medium text-sm px-4 py-2 rounded-lg"
                    >
                      {size}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Parts Breakdown */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-8">
            Complete Parts Breakdown
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SpecsTable
              title="Wooden Parts (Lakdi ke Hisse)"
              parts={product.parts.wooden}
              color="forest"
            />
            <SpecsTable
              title="Metal Parts (Dhatu ke Hisse)"
              parts={product.parts.metal}
              color="brown"
            />
            <SpecsTable
              title="Fabrics (Kapde)"
              parts={product.parts.fabric}
              color="charcoal"
            />
            <SpecsTable
              title="Hardware & Screws"
              parts={product.parts.hardware}
              color="brown"
            />
          </div>

          {/* Tools */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-charcoal mb-4">
              Required Tools (Auzaar)
            </h3>
            <div className="flex flex-wrap gap-3">
              {product.parts.tools.map((tool) => (
                <div
                  key={tool.name}
                  className="bg-cream rounded-xl px-5 py-3 border border-sand/50"
                >
                  <div className="font-medium text-charcoal text-sm">
                    {tool.name}
                  </div>
                  <div className="text-xs text-charcoal-light">
                    {tool.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Optional */}
          <div className="mt-8 bg-brown/5 rounded-xl p-6 border border-brown/20">
            <h3 className="text-lg font-bold text-brown mb-2">
              Optional Upgrade
            </h3>
            <p className="text-charcoal-light">
              <strong className="text-charcoal">
                {product.parts.optional[0].name}
              </strong>{" "}
              &mdash; {product.parts.optional[0].description}
            </p>
          </div>
        </div>
      </section>

      {/* Sewing & Stitching Plan */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <SewingPlan data={product.sewingPlan} />
        </div>
      </section>

      {/* Downloads */}
      <section id="downloads" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-8">
          Downloads
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
          <a
            href="/bom-safari-tent-b-series.xlsx"
            download
            className="bg-white rounded-xl p-6 shadow-sm border border-sand/50 hover:shadow-md transition-shadow group"
          >
            <div className="w-12 h-12 rounded-lg bg-forest/10 text-forest flex items-center justify-center mb-4 group-hover:bg-forest/20 transition-colors">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="font-bold text-charcoal mb-1">
              Bill of Materials (BOM)
            </h3>
            <p className="text-sm text-charcoal-light mb-3">
              Complete parts list with categories, dimensions, and materials.
            </p>
            <span className="text-sm font-medium text-forest">
              Download .xlsx &rarr;
            </span>
          </a>
          <a
            href="/catalog-safari-tent-b-series.pdf"
            download
            className="bg-white rounded-xl p-6 shadow-sm border border-sand/50 hover:shadow-md transition-shadow group"
          >
            <div className="w-12 h-12 rounded-lg bg-brown/10 text-brown flex items-center justify-center mb-4 group-hover:bg-brown/20 transition-colors">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-bold text-charcoal mb-1">Product Catalog</h3>
            <p className="text-sm text-charcoal-light mb-3">
              Professional brochure with specs, features, and installation
              overview.
            </p>
            <span className="text-sm font-medium text-brown">
              Download .pdf &rarr;
            </span>
          </a>
        </div>
      </section>

      {/* Premium Add-Ons */}
      <section className="bg-gradient-to-br from-cream to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
            Premium Add-Ons, Perfect Finish
          </h2>
          <p className="text-charcoal-light mb-8">
            Enhance your glamping experience with resort-grade accessories.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.addOns.map((addon) => (
              <div
                key={addon.name}
                className="bg-white rounded-xl p-6 shadow-sm border border-sand/50 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-brown/10 text-brown flex items-center justify-center mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="font-bold text-charcoal mb-2">{addon.name}</h3>
                <p className="text-sm text-charcoal-light">{addon.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section id="roi" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
            Calculate Your ROI Before You Invest
          </h2>
          <p className="text-charcoal-light mb-8">
            Get a clear picture of your returns in just a few clicks.
          </p>
          <ROICalculator defaults={product.roiDefaults} />
        </div>
      </section>

      {/* Video */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-8">
            Watch Installation Video
          </h2>
          <div className="aspect-video max-w-3xl rounded-xl overflow-hidden shadow-lg">
            <iframe
              src="https://www.youtube.com/embed/KyBrvuYbPC8"
              title="Safari Tent B Series Installation"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
            FAQs
          </h2>
          <p className="text-charcoal-light mb-8">
            Find quick answers about the Safari Tent B Series.
          </p>
          <FAQSection faqs={product.faqs} />
        </div>
      </section>
    </div>
  );
}
