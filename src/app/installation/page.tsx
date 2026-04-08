import Link from "next/link";
import { product } from "@/data/safari-tent-b-series";
import InstallationStep from "@/components/InstallationStep";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Installation Guide - Safari Tent B Series - GlampLux",
  description:
    "Step-by-step installation guide for the Safari Tent B Series. Learn how to assemble the wooden frame, install fabric, and secure the tent.",
};

export default function Installation() {
  const allTools = [
    ...product.parts.tools,
    { name: "Screws (M5\u00d735)", description: "Flat head self-tapping pointed tail screws" },
    { name: "Eye-screws", description: "Floor rope anchoring screws" },
    { name: "Buckle Straps", description: "Adjustable tensioning straps" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-forest to-forest-light text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex items-center gap-2 mb-4">
            <Link
              href="/"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/products/safari-tent-b-series"
              className="text-sm text-white/60 hover:text-white transition-colors"
            >
              Safari Tent B Series
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-sm">Installation</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Installation Guide
          </h1>
          <p className="text-white/80 max-w-lg leading-relaxed">
            Follow these 7 steps to assemble your Safari Tent B Series. Estimated
            assembly time: 4-6 hours with 2-3 people.
          </p>
        </div>
      </section>

      {/* Tools Required */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border border-sand/50">
          <h2 className="text-xl font-bold text-charcoal mb-2">
            Tools & Materials Required
          </h2>
          <p className="text-sm text-charcoal-light mb-4">
            Ensure you have all the following tools before starting assembly.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {allTools.map((tool) => (
              <div
                key={tool.name}
                className="bg-cream rounded-lg p-3 text-center"
              >
                <div className="font-medium text-sm text-charcoal">
                  {tool.name}
                </div>
                <div className="text-xs text-charcoal-light mt-1">
                  {tool.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-8">
          Assembly Steps
        </h2>
        <div>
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
      </section>

      {/* Safety Tips */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-charcoal mb-6">
            Safety Tips
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Always wear gloves when handling metal brackets and connectors.",
              "Use a stable ladder when working at height. Have someone hold it steady.",
              "Tighten all screws firmly but avoid over-tightening to prevent wood splitting.",
              "Ensure the ground surface is level before starting foundation setup.",
              "Check weather conditions \u2014 avoid assembly during rain or strong winds.",
              "Keep children and pets away from the assembly area.",
            ].map((tip, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-cream rounded-xl p-4 border border-sand/50"
              >
                <div className="w-6 h-6 rounded-full bg-brown/10 text-brown flex items-center justify-center shrink-0 mt-0.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-charcoal-light">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-charcoal mb-6">
          Watch Full Installation Video
        </h2>
        <div className="aspect-video rounded-xl overflow-hidden shadow-lg">
          <iframe
            src="https://www.youtube.com/embed/KyBrvuYbPC8"
            title="Safari Tent B Series Installation"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-forest to-forest-light text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h2 className="text-2xl font-bold mb-3">Need the Parts List?</h2>
          <p className="text-white/80 mb-6">
            Download the complete Bill of Materials for easy procurement.
          </p>
          <Link
            href="/products/safari-tent-b-series#downloads"
            className="inline-flex items-center justify-center bg-brown hover:bg-brown-light text-white font-semibold px-8 py-4 rounded-xl transition-colors"
          >
            Download BOM & Catalog
          </Link>
        </div>
      </section>
    </div>
  );
}
