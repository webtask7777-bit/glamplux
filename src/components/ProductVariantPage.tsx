import Link from "next/link";
import Image from "next/image";
import FAQSection from "@/components/FAQSection";
import PriceEstimator from "@/components/PriceEstimator";
import type { ProductVariant } from "@/data/product-variants";

interface Props {
  product: ProductVariant;
  model3d?: React.ReactNode;
}

const ACCENT_MAP = {
  amber: {
    fromBadge: "from-amber-500/90",
    pill: "text-amber-300 border-amber-300/40",
    heroGradient: "from-amber-900/70 via-charcoal/70 to-charcoal/90",
    bgBand: "from-amber-50 via-white to-amber-50/50",
    btn: "bg-amber-500 hover:bg-amber-400 text-charcoal shadow-amber-500/20",
    chipBg: "bg-amber-500/10 text-amber-700",
    priceColor: "text-amber-300",
  },
  emerald: {
    fromBadge: "from-emerald-500/90",
    pill: "text-emerald-300 border-emerald-300/40",
    heroGradient: "from-emerald-900/70 via-charcoal/70 to-charcoal/90",
    bgBand: "from-emerald-50 via-white to-emerald-50/50",
    btn: "bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20",
    chipBg: "bg-emerald-500/10 text-emerald-700",
    priceColor: "text-emerald-300",
  },
  rose: {
    fromBadge: "from-rose-500/90",
    pill: "text-rose-200 border-rose-200/40",
    heroGradient: "from-rose-900/70 via-charcoal/70 to-charcoal/90",
    bgBand: "from-rose-50 via-white to-rose-50/50",
    btn: "bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20",
    chipBg: "bg-rose-500/10 text-rose-700",
    priceColor: "text-rose-200",
  },
  sky: {
    fromBadge: "from-sky-500/90",
    pill: "text-sky-200 border-sky-200/40",
    heroGradient: "from-sky-900/70 via-charcoal/70 to-charcoal/90",
    bgBand: "from-sky-50 via-white to-sky-50/50",
    btn: "bg-sky-500 hover:bg-sky-400 text-white shadow-sky-500/20",
    chipBg: "bg-sky-500/10 text-sky-700",
    priceColor: "text-sky-200",
  },
} as const;

// Extract a display-friendly short unit from strings like "6000 mm (6 m)" → "6m"
const shortDim = (s: string): string => {
  const paren = s.match(/\(([^)]+)\)/);
  if (paren) {
    const inner = paren[1].split("·")[0].trim();
    return inner.replace(/\s+/g, "");
  }
  return s;
};

export default function ProductVariantPage({ product, model3d }: Props) {
  const a = ACCENT_MAP[product.accentColor];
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
            href="#estimator"
            className={`flex-1 max-w-[200px] inline-flex items-center justify-center font-semibold px-5 py-3 rounded-xl transition-colors text-sm shadow-lg ${a.btn}`}
          >
            Build Estimate &rarr;
          </a>
        </div>
      </div>

      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={product.heroImage}
            alt={product.name}
            fill
            className="object-cover object-center"
            priority
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${a.heroGradient}`} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="flex items-center gap-2 mb-8">
            <Link href="/" className="text-sm text-white/50 hover:text-white transition-colors">Home</Link>
            <span className="text-white/30">/</span>
            <Link href="/products" className="text-sm text-white/50 hover:text-white transition-colors">Products</Link>
            <span className="text-white/30">/</span>
            <span className="text-sm text-white/80">{product.name}</span>
          </div>

          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {product.heroBadges.map((b) => (
                <span
                  key={b}
                  className={`text-[11px] uppercase tracking-widest font-semibold border px-4 py-1.5 rounded-full ${a.pill}`}
                >
                  {b}
                </span>
              ))}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-3 leading-tight">
              {product.name}
            </h1>
            {product.hindiName && (
              <div className="text-2xl text-white/50 font-medium mb-4">
                {product.hindiName}
              </div>
            )}
            <p className="text-lg text-white/70 leading-relaxed mb-8 max-w-xl">
              {product.shortDescription}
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
                { label: "Width", value: shortDim(product.dimensions.width) },
                { label: "Length", value: shortDim(product.dimensions.length) },
                { label: "Ridge", value: shortDim(product.dimensions.ridgeHeight) },
                { label: "Wall", value: shortDim(product.dimensions.wallHeight) },
                { label: "Area", value: product.dimensions.carpetArea },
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
                href="#estimator"
                className={`inline-flex items-center justify-center font-semibold px-8 py-3.5 rounded-xl transition-colors text-base shadow-lg ${a.btn}`}
              >
                Build Estimate &rarr;
              </a>
              <a
                href="#inspiration"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base"
              >
                Learn the story
              </a>
              <a
                href="#enquire"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base"
              >
                Request quote
              </a>
            </div>

            {/* Trust strip */}
            <div className="flex flex-wrap items-center gap-5 text-white/50 text-sm">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {product.capacity}
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {product.assemblyTime}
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

      {/* ===================== INSPIRATION / STORY ===================== */}
      <section id="inspiration" className={`bg-gradient-to-b ${a.bgBand}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className={`inline-block text-[11px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full mb-4 ${a.chipBg}`}>
                {product.origin}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-4 leading-tight">
                {product.inspirationHeading}
              </h2>
              <p className="text-charcoal-light leading-relaxed text-lg mb-6">
                {product.inspirationBody}
              </p>
              <p className="text-charcoal leading-relaxed">
                {product.description}
              </p>
            </div>
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={product.gallery[0]?.src || product.heroImage}
                alt={`${product.name} — ${product.gallery[0]?.label || ""}`}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/40 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <div className="text-xs uppercase tracking-wider opacity-70 mb-1">
                  {product.series}
                </div>
                <div className="text-xl font-bold">{product.tagline}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FEATURES ===================== */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
              What makes it special
            </h2>
            <p className="text-charcoal-light max-w-2xl mx-auto">
              Every design decision is tuned for the real Indian operating environment — heat, monsoon, dust, and long-term resort use.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.features.map((f) => (
              <div
                key={f.title}
                className="bg-cream/50 border border-sand/50 rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl ${a.chipBg} flex items-center justify-center mb-4 font-bold text-xl`}>
                  {f.icon === "space" ? "◱" : f.icon === "wood" ? "▦" : f.icon === "tool" ? "◈" : "◉"}
                </div>
                <h3 className="font-bold text-charcoal mb-2">{f.title}</h3>
                <p className="text-sm text-charcoal-light leading-relaxed">
                  {f.description}
                </p>
              </div>
            ))}
          </div>

          {/* Highlights pills */}
          <div className="mt-10 flex flex-wrap gap-2 justify-center">
            {product.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-2 bg-cream border border-sand/60 rounded-full px-4 py-2 text-sm text-charcoal-light"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-forest/60" />
                {h}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== INTERACTIVE 3D ===================== */}
      {model3d && (
        <section className="bg-gradient-to-b from-cream via-white to-cream border-t border-sand/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center mb-10">
              <span className="inline-block text-[11px] uppercase tracking-widest font-semibold text-forest border border-forest/30 px-3 py-1 rounded-full mb-4">
                Interactive 3D View
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
                Explore the {product.name}
              </h2>
              <p className="text-charcoal-light max-w-2xl mx-auto">
                Drag to rotate. Scroll to zoom. See the proportions, frame layout, and roof line before you commit.
              </p>
            </div>
            {model3d}
          </div>
        </section>
      )}

      {/* ===================== GALLERY ===================== */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
            See it in action
          </h2>
          <p className="text-charcoal-light mb-8">
            {product.name} in the field — from setup to finished installation.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {product.gallery.map((g, i) => (
              <div
                key={i}
                className="relative aspect-square rounded-xl overflow-hidden group shadow-md"
              >
                <Image
                  src={g.src}
                  alt={g.label}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-xs font-medium">{g.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== LIVE PRICE ESTIMATOR ===================== */}
      <section id="estimator" className="bg-gradient-to-b from-cream via-white to-cream border-t border-sand/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center mb-10">
            <span className="inline-block text-[11px] uppercase tracking-widest font-semibold text-forest border border-forest/30 px-3 py-1 rounded-full mb-4">
              Transparent Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal mb-3 leading-tight">
              Configure your order, see the price live.
            </h2>
            <p className="text-charcoal-light max-w-2xl mx-auto">
              Pick quantity, add-ons, and delivery zone — the estimate updates in real time. GST and bulk discounts applied automatically.
            </p>
          </div>
          <PriceEstimator
            basePrice={product.price.discounted}
            whatsappNumber="919876543210"
            addons={product.addons}
          />
        </div>
      </section>

      {/* ===================== SPECS TABLE ===================== */}
      <section className="bg-white border-t border-sand/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-10 text-center">
            Specifications
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-cream rounded-2xl p-6 border border-sand/50">
              <h3 className="font-bold text-charcoal mb-4">Dimensions</h3>
              <div className="space-y-3">
                {[
                  { label: "Width", value: product.dimensions.width },
                  { label: "Length", value: product.dimensions.length },
                  { label: "Ridge Height", value: product.dimensions.ridgeHeight },
                  { label: "Wall Height", value: product.dimensions.wallHeight },
                  { label: "Carpet Area", value: product.dimensions.carpetArea },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-2 border-b border-sand/50 last:border-0"
                  >
                    <span className="text-charcoal-light">{row.label}</span>
                    <span className="font-semibold text-charcoal">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-cream rounded-2xl p-6 border border-sand/50">
              <h3 className="font-bold text-charcoal mb-4">Practical Details</h3>
              <div className="space-y-3">
                {[
                  { label: "Capacity", value: product.capacity },
                  { label: "Assembly Time", value: product.assemblyTime },
                  { label: "Series", value: product.series },
                  { label: "Warranty", value: "3 years frame / 1 year canvas" },
                  { label: "Delivery", value: "Pan-India, 4–6 weeks" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-2 border-b border-sand/50 last:border-0"
                  >
                    <span className="text-charcoal-light">{row.label}</span>
                    <span className="font-semibold text-charcoal text-right">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FAQs ===================== */}
      <section className="bg-cream">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-2">FAQs</h2>
          <p className="text-charcoal-light mb-8">
            Quick answers about the {product.name}.
          </p>
          <FAQSection faqs={product.faqs} />
        </div>
      </section>

      {/* ===================== CTA — ENQUIRE ===================== */}
      <section id="enquire" className="bg-gradient-to-br from-forest to-forest-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            {product.ctaHeading}
          </h2>
          <p className="text-white/70 mb-8 max-w-xl mx-auto">{product.ctaSub}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                `Hi, I'm interested in the ${product.name}. Please share a detailed quote.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg gap-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              WhatsApp Us
            </a>
            <Link
              href="/products"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg gap-2"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
