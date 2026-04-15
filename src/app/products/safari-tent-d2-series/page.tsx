import Link from "next/link";
import Image from "next/image";
import { product } from "@/data/safari-tent-d2-series";
import SpecsTable from "@/components/SpecsTable";
import DimensionDiagram from "@/components/DimensionDiagram";
import RealisticTentWrapper from "@/components/RealisticTentWrapper";
import PriceEstimator from "@/components/PriceEstimator";
import ROICalculator from "@/components/ROICalculator";
import FAQSection from "@/components/FAQSection";
import SewingPlan from "@/components/SewingPlan";
import InstallationStep from "@/components/InstallationStep";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Safari Tent D2 Series — Premium Glamping Tent | GlampLux",
  description:
    "Premium 5m x 7m safari glamping tent. Wooden frame, waterproof canvas, 35 sq m luxury space. Perfect for resorts, eco-stays & farm tourism. Starting ₹2,50,000.",
};

export default function SafariTentD2Series() {
  return (
    <div className="pb-20 lg:pb-0">
      {/* ===================== STICKY MOBILE QUICK-BUY BAR ===================== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand/50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-charcoal-light font-medium">Starting at</span>
            <span className="text-xl font-bold text-charcoal leading-none">
              &#8377;{product.price.discounted.toLocaleString("en-IN")}
            </span>
          </div>
          <a href="#estimator" className="flex-1 max-w-[200px] inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-charcoal font-semibold px-5 py-3 rounded-xl transition-colors text-sm shadow-lg shadow-amber-500/20">
            Build Estimate &rarr;
          </a>
        </div>
      </div>

      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/tent-hero-200.png"
            alt="Safari Tent D2 Series — Premium Glamping Tent"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/70 to-charcoal/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="flex items-center gap-2 mb-8">
            <Link href="/" className="text-sm text-white/50 hover:text-white transition-colors">Home</Link>
            <span className="text-white/30">/</span>
            <Link href="/" className="text-sm text-white/50 hover:text-white transition-colors">Products</Link>
            <span className="text-white/30">/</span>
            <span className="text-sm text-white/80">Safari Tent D2 Series</span>
          </div>

          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] uppercase tracking-widest font-semibold text-amber-300 border border-amber-300/40 px-4 py-1.5 rounded-full">
                D2 Series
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
                {Math.round((1 - product.price.discounted / product.price.original) * 100)}% OFF
              </span>
            </div>

            {/* Spec pills */}
            <div className="flex flex-wrap gap-3 mb-8">
              {[
                { label: "Width", value: "5m" },
                { label: "Height", value: "4.3m" },
                { label: "Wall", value: "1.7m" },
                { label: "Length", value: "7m" },
                { label: "Area", value: "35 sq m" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2">
                  <span className="text-sm font-bold text-white">{s.value}</span>
                  <span className="text-xs text-white/50">{s.label}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <a href="#estimator" className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-charcoal font-semibold px-8 py-3.5 rounded-xl transition-colors text-base shadow-lg shadow-amber-500/20">
                Build Estimate &rarr;
              </a>
              <a href="#3d-explorer" className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg>
                Explore in 3D
              </a>
              <a href="#downloads" className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-base">
                Download Brochure
              </a>
            </div>

            {/* Trust strip */}
            <div className="flex items-center gap-6 text-white/50 text-sm">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                50+ Resorts Trust Us
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                3 Year Warranty
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                6-8 Hr Assembly
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 3D EXPLORER — FLAGSHIP SECTION ===================== */}
      <section id="3d-explorer" className="bg-gradient-to-b from-charcoal via-charcoal to-forest/20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div>
              <span className="inline-block text-[11px] uppercase tracking-widest font-semibold text-amber-300 border border-amber-300/40 px-3 py-1 rounded-full mb-4">
                Interactive 3D Explorer
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                Inspect every bolt, <br className="hidden sm:block" />seam & structural joint.
              </h2>
              <p className="text-white/60 max-w-xl leading-relaxed">
                A fully interactive 3D model with 50+ named parts. Click any component to see its material, quantity, role & BOM reference — the same data your fabricator will get.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "50+ Parts", icon: "[+]" },
                { label: "5 View Modes", icon: "[V]" },
                { label: "Exploded View", icon: "[X]" },
                { label: "Click to Inspect", icon: "[i]" },
              ].map((b) => (
                <span key={b.label} className="inline-flex items-center gap-2 text-xs font-medium text-white/70 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
                  <span className="text-amber-300 font-mono text-[10px]">{b.icon}</span>
                  {b.label}
                </span>
              ))}
            </div>
          </div>

          {/* 3D viewer — premium frame with subtle glow */}
          <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-b from-white/5 to-transparent shadow-2xl">
            <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-amber-300/10 via-transparent to-forest/10 pointer-events-none" />
            <div className="relative">
              <RealisticTentWrapper />
            </div>
          </div>

          {/* How-to hints */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
            {[
              { title: "Drag", desc: "Rotate the model", icon: "↔" },
              { title: "Scroll", desc: "Zoom in/out", icon: "⊙" },
              { title: "Click a part", desc: "See its spec & BOM", icon: "◉" },
              { title: "Switch modes", desc: "Skeleton / Roof / Walls / Interior / Floor", icon: "▦" },
            ].map((h) => (
              <div key={h.title} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-amber-300 text-xl leading-none shrink-0 mt-0.5">{h.icon}</div>
                <div>
                  <div className="font-semibold text-white text-sm">{h.title}</div>
                  <div className="text-xs text-white/50 leading-snug">{h.desc}</div>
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
              Pick quantity, add-ons, and delivery zone — the estimate updates in real time. GST and bulk discounts applied automatically. Send it straight to our team on WhatsApp.
            </p>
          </div>

          <PriceEstimator basePrice={product.price.discounted} whatsappNumber="919876543210" />
        </div>
      </section>

      {/* ===================== WHY THIS TENT — BUYER BENEFITS ===================== */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
              Why Resort Owners Choose the D2
            </h2>
            <p className="text-charcoal-light max-w-2xl mx-auto">
              A tent that pays for itself. Premium build quality meets smart business returns.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: "💰", title: "ROI in 3-6 Months", desc: "At ₹10K/night, 65% occupancy = ₹23L+ annual revenue per tent." },
              { icon: "🏗️", title: "10-15 Year Frame Life", desc: "Treated wooden frame with galvanized steel connectors. Built to outlast seasons." },
              { icon: "🌧️", title: "All-Weather Ready", desc: "360-500 GSM waterproof canvas, PU-sealed seams, 80 km/h wind rated." },
              { icon: "⚡", title: "1-Day Assembly", desc: "3-4 workers, 6-8 hours. No special skills. Modular snap-fit design." },
            ].map((b) => (
              <div key={b.title} className="text-center p-6">
                <div className="text-4xl mb-4">{b.icon}</div>
                <h3 className="font-bold text-charcoal mb-2">{b.title}</h3>
                <p className="text-sm text-charcoal-light leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== MATERIALS & TECHNOLOGY ===================== */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
              Built with the Best Materials
            </h2>
            <p className="text-charcoal-light max-w-2xl mx-auto">
              Every component is sourced from trusted brands — engineered for durability, weather resistance, and years of trouble-free glamping.
            </p>
          </div>

          {/* Top row — 3 cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {[
              {
                title: "UV-Protection Canvas",
                subtitle: "360-500 GSM PU-coated canvas, engineered for sun resistance",
                gradient: "from-amber-100 via-amber-200/80 to-amber-300/60",
              },
              {
                title: "Brass Grommets",
                subtitle: "Reinforced strength at every rope & stake attachment point",
                gradient: "from-stone-100 via-stone-200/80 to-stone-300/60",
              },
              {
                title: "3M Dual Lock",
                subtitle: "Industrial velcro strips for quick canvas-to-frame fastening",
                gradient: "from-amber-200/80 via-yellow-100/60 to-amber-100",
              },
            ].map((card) => (
              <a
                key={card.title}
                href="#3d-explorer"
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-8 min-h-[260px] flex flex-col justify-end group`}
              >
                {/* Decorative light ray */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-white/30 to-transparent pointer-events-none" />
                <h3 className="text-2xl sm:text-3xl font-extrabold text-charcoal leading-tight mb-2 relative z-10">
                  {card.title.split(" ").slice(0, -1).join(" ")}<br />{card.title.split(" ").slice(-1)}
                </h3>
                <p className="text-sm text-charcoal/70 mb-4 relative z-10 max-w-[220px]">{card.subtitle}</p>
                <span className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-charcoal border border-charcoal/40 rounded-full px-4 py-2 w-fit group-hover:bg-charcoal group-hover:text-white transition-colors relative z-10">
                  See it in 3D &rarr;
                </span>
              </a>
            ))}
          </div>

          {/* Bottom row — 2 cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: "YKK #10 Zippers",
                subtitle: "Heavy-duty coil zippers, dual-slider, UV-resistant tape",
                gradient: "from-stone-200/80 via-stone-100 to-stone-200/60",
              },
              {
                title: "PU Seam Tape",
                subtitle: "22mm hot-melt waterproof tape on every double-lap felled seam",
                gradient: "from-amber-100 via-amber-200/70 to-yellow-100/60",
              },
            ].map((card) => (
              <a
                key={card.title}
                href="#3d-explorer"
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-8 min-h-[260px] flex flex-col justify-end group`}
              >
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-white/30 to-transparent pointer-events-none" />
                <h3 className="text-2xl sm:text-3xl font-extrabold text-charcoal leading-tight mb-2 relative z-10">
                  {card.title.split(" ").slice(0, -1).join(" ")}<br />{card.title.split(" ").slice(-1)}
                </h3>
                <p className="text-sm text-charcoal/70 mb-4 relative z-10 max-w-[260px]">{card.subtitle}</p>
                <span className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-charcoal border border-charcoal/40 rounded-full px-4 py-2 w-fit group-hover:bg-charcoal group-hover:text-white transition-colors relative z-10">
                  See it in 3D &rarr;
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== GALLERY PLACEHOLDER ===================== */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
            See It Set Up
          </h2>
          <p className="text-charcoal-light mb-8">
            From frame to finished — the D2 Series in action.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { src: "/tent-hero-162.png", label: "Inner fabric installation" },
              { src: "/tent-hero-200.png", label: "Roof fabric draping" },
              { src: "/tent-hero-155.png", label: "Frame with fabric" },
              { src: "/tent-hero-162.png", label: "Near-complete setup" },
            ].map((img, i) => (
              <div key={i} className="relative aspect-[4/3] rounded-xl overflow-hidden group">
                <Image
                  src={img.src}
                  alt={img.label}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent" />
                <span className="absolute bottom-3 left-3 text-white text-sm font-medium">{img.label}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-charcoal-light mt-6 italic">
            Showing installation process photos. Final glamping setup photos coming soon.
          </p>
        </div>
      </section>

      {/* ===================== WHAT'S INCLUDED — SIMPLE ===================== */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-3">
            What&apos;s in the Box
          </h2>
          <p className="text-charcoal-light mb-10">
            Everything you need to set up a complete luxury tent. No hidden costs.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: "🪵", category: "Wooden Frame", items: "6 Poles, 5 Beams, 10 Rafters, Ridge Beam, Gable Poles, Braces, Purlins, Collar Ties" },
              { icon: "🔩", category: "Metal Connectors", items: "8 Base Brackets, 5 Ridge Connectors, 10 Eave Connectors, 8 T-Joints, Hurricane Clips" },
              { icon: "🏕️", category: "Fabric Panels", items: "Waterproof Roof (PU-coated), 4 Wall Panels, Inner Lining, Drip Valance, Gable Triangles" },
              { icon: "🔧", category: "Hardware Kit", items: "140+ Screws (M5x35), 12 Eye-Screws, 12 Guy Ropes, 12 Ground Anchors, Buckle Straps" },
              { icon: "📐", category: "GI Pipe Kit", items: "22 Galvanized Iron Pipes (5 sizes) for inner fabric structure with clip buckle straps" },
              { icon: "📋", category: "Assembly Pack", items: "Frame Drawings (A/B/C/D), Installation Guide, Tools List, QC Checklist" },
            ].map((item) => (
              <div key={item.category} className="bg-cream rounded-xl p-6 border border-sand/50">
                <div className="text-3xl mb-3">{item.icon}</div>
                <h3 className="font-bold text-charcoal mb-2">{item.category}</h3>
                <p className="text-sm text-charcoal-light leading-relaxed">{item.items}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== ROI CALCULATOR ===================== */}
      <section className="bg-charcoal text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold mb-2">
            Will It Pay for Itself?
          </h2>
          <p className="text-white/60 mb-8">
            Spoiler: yes, usually within 3-6 months. Play with the numbers yourself.
          </p>
          <ROICalculator defaults={product.roiDefaults} />
        </div>
      </section>

      {/* ===================== TESTIMONIALS ===================== */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-10 text-center">
            What Resort Owners Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                quote: "Hamne 8 tents lagaye farm stay pe. 4 mahine mein investment recover ho gaya. Guests love the experience.",
                name: "Rajesh Patel",
                role: "Owner, Green Valley Farm Stay, Gujarat",
                stars: 5,
              },
              {
                quote: "Build quality bahut solid hai. Monsoon mein bhi ek drop bhi leak nahi hua. 2 saal ho gaye, abhi bhi nayi jaisi dikhti hai.",
                name: "Priya Sharma",
                role: "MD, Himalayan Glamping Co., Manali",
                stars: 5,
              },
              {
                quote: "Assembly bohot easy thi. 4 logon ne 1 din mein laga diya. Ab 6 tents ka order de rahe hain expansion ke liye.",
                name: "Amit Verma",
                role: "Director, Riverside Eco Resort, Rishikesh",
                stars: 5,
              },
            ].map((t) => (
              <div key={t.name} className="bg-cream rounded-2xl p-8 border border-sand/50">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-charcoal leading-relaxed mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="font-bold text-charcoal text-sm">{t.name}</div>
                  <div className="text-xs text-charcoal-light">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PREMIUM ADD-ONS ===================== */}
      <section className="bg-gradient-to-br from-cream to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-2">
            Complete the Experience
          </h2>
          <p className="text-charcoal-light mb-8">
            Resort-grade accessories to turn a tent into a destination.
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

      {/* ===================== VIDEO ===================== */}
      <section className="bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Watch It Come Together
          </h2>
          <p className="text-white/50 mb-8">
            Full installation walkthrough — from flat-pack to finished tent.
          </p>
          <div className="aspect-video max-w-4xl rounded-2xl overflow-hidden shadow-2xl">
            <iframe
              src="https://www.youtube.com/embed/KyBrvuYbPC8"
              title="Safari Tent D2 Series Installation"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      </section>

      {/* ===================== DOWNLOADS ===================== */}
      <section id="downloads" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-8">
            Downloads
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
            <a
              href="/bom-safari-tent-d2-series.xlsx"
              download
              className="bg-cream rounded-xl p-6 border border-sand/50 hover:shadow-md transition-shadow group"
            >
              <div className="w-12 h-12 rounded-lg bg-forest/10 text-forest flex items-center justify-center mb-4 group-hover:bg-forest/20 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-bold text-charcoal mb-1">Bill of Materials (BOM)</h3>
              <p className="text-sm text-charcoal-light mb-3">Complete parts list with dimensions and materials.</p>
              <span className="text-sm font-medium text-forest">Download .xlsx &rarr;</span>
            </a>
            <a
              href="/catalog-safari-tent-d2-series.pdf"
              download
              className="bg-cream rounded-xl p-6 border border-sand/50 hover:shadow-md transition-shadow group"
            >
              <div className="w-12 h-12 rounded-lg bg-brown/10 text-brown flex items-center justify-center mb-4 group-hover:bg-brown/20 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-bold text-charcoal mb-1">Product Catalog</h3>
              <p className="text-sm text-charcoal-light mb-3">Professional brochure with specs and features.</p>
              <span className="text-sm font-medium text-brown">Download .pdf &rarr;</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===================== FAQs ===================== */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-3xl sm:text-4xl font-bold text-charcoal mb-2">FAQs</h2>
          <p className="text-charcoal-light mb-8">Quick answers about the Safari Tent D2 Series.</p>
          <FAQSection faqs={product.faqs} />
        </div>
      </section>

      {/* ===================== CTA — ENQUIRE ===================== */}
      <section id="enquire" className="bg-gradient-to-br from-forest to-forest-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Start Your Glamping Business?
          </h2>
          <p className="text-white/70 mb-8 max-w-xl mx-auto">
            Get a custom quote for your resort. Bulk pricing available for 5+ tents. Free site consultation included.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="https://wa.me/919876543210?text=Hi%2C%20I%27m%20interested%20in%20the%20Safari%20Tent%20D2%20Series"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg gap-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              WhatsApp Us
            </a>
            <a
              href="tel:+919876543210"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-colors text-lg gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              Call Now
            </a>
          </div>
          <div className="flex items-center justify-center gap-8 text-white/50 text-sm">
            <span>Free Site Visit</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Bulk Discounts</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Pan-India Delivery</span>
          </div>
        </div>
      </section>

      {/* ===================== TECHNICAL SPECS — COLLAPSIBLE ===================== */}
      <section className="bg-white border-t border-sand/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <div>
                <h2 className="text-2xl font-bold text-charcoal">Technical Specifications</h2>
                <p className="text-sm text-charcoal-light mt-1">For manufacturers, architects & engineers</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-cream border border-sand/50 flex items-center justify-center group-open:rotate-180 transition-transform">
                <svg className="w-5 h-5 text-charcoal" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
              </div>
            </summary>

            <div className="mt-8 space-y-16">
              {/* Dimensions */}
              <div>
                <h3 className="text-xl font-bold text-charcoal mb-6">Dimensions & Drawing</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <DimensionDiagram />
                  <div className="space-y-4">
                    <div className="bg-cream rounded-xl p-6 border border-sand/50">
                      <h4 className="font-bold text-charcoal mb-4">Key Measurements</h4>
                      <div className="space-y-3">
                        {[
                          { label: "Overall Width", value: product.dimensions.width },
                          { label: "Total Height (to Ridge)", value: product.dimensions.height },
                          { label: "Inner Wall Height", value: product.dimensions.wallHeight },
                        ].map((dim) => (
                          <div key={dim.label} className="flex items-center justify-between py-2 border-b border-sand/50 last:border-0">
                            <span className="text-charcoal-light">{dim.label}</span>
                            <span className="font-semibold text-charcoal">{dim.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-cream rounded-xl p-6 border border-sand/50">
                      <h4 className="font-bold text-charcoal mb-4">GI Pipe Lengths</h4>
                      <div className="flex flex-wrap gap-2">
                        {["1170 mm", "1500 mm", "1770 mm", "3080 mm", "3300 mm"].map((size) => (
                          <span key={size} className="bg-forest/10 text-forest font-medium text-sm px-4 py-2 rounded-lg">{size}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Parts Breakdown */}
              <div>
                <h3 className="text-xl font-bold text-charcoal mb-6">Complete Parts Breakdown</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SpecsTable title="Wooden Parts (Lakdi ke Hisse)" parts={product.parts.wooden} color="forest" />
                  <SpecsTable title="Metal Parts (Dhatu ke Hisse)" parts={product.parts.metal} color="brown" />
                  <SpecsTable title="Fabrics (Kapde)" parts={product.parts.fabric} color="charcoal" />
                  <SpecsTable title="Hardware & Screws" parts={product.parts.hardware} color="brown" />
                </div>
                <div className="mt-8">
                  <h4 className="text-lg font-bold text-charcoal mb-4">Required Tools</h4>
                  <div className="flex flex-wrap gap-3">
                    {product.parts.tools.map((tool) => (
                      <div key={tool.name} className="bg-cream rounded-xl px-5 py-3 border border-sand/50">
                        <div className="font-medium text-charcoal text-sm">{tool.name}</div>
                        <div className="text-xs text-charcoal-light">{tool.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sewing Plan */}
              <div>
                <h3 className="text-xl font-bold text-charcoal mb-6">Sewing & Stitching Plan</h3>
                <SewingPlan data={product.sewingPlan} />
              </div>

              {/* Installation Steps */}
              <div>
                <h3 className="text-xl font-bold text-charcoal mb-2">Installation Guide (13 Steps, 5 Phases)</h3>
                <p className="text-charcoal-light mb-6">Based on Jumei Glamping factory video. 3-4 workers, 6-8 hours total.</p>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
                  {[
                    { phase: 1, label: "Before Installing", time: "45 min" },
                    { phase: 2, label: "Base Positioning", time: "30 min" },
                    { phase: 3, label: "Assembling Frames", time: "3 hr" },
                    { phase: 4, label: "Inner Fabric", time: "1.5 hr" },
                    { phase: 5, label: "Roof Fabric", time: "2 hr" },
                  ].map((p) => (
                    <div key={p.phase} className="bg-forest/5 border border-forest/20 rounded-xl p-3 text-center">
                      <div className="text-xs text-forest font-medium">Phase {p.phase}</div>
                      <div className="font-bold text-charcoal text-sm">{p.label}</div>
                      <div className="text-xs text-charcoal-light">{p.time}</div>
                    </div>
                  ))}
                </div>
                <div className="max-w-3xl">
                  {product.installationSteps.map((s, i) => (
                    <InstallationStep
                      key={s.step}
                      step={s.step}
                      title={s.title}
                      description={s.description}
                      tools={s.tools}
                      isLast={i === product.installationSteps.length - 1}
                    />
                  ))}
                </div>
              </div>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
