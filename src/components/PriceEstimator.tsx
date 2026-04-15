"use client";

import { useMemo, useState } from "react";

interface AddOn {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  icon: string;
}

interface PriceEstimatorProps {
  basePrice: number;
  whatsappNumber?: string;
  addons?: AddOn[];
}

const DEFAULT_ADDONS: AddOn[] = [
  {
    id: "deck",
    title: "Raised Wooden Deck",
    subtitle: "35cm timber platform, 25mm treated pine",
    price: 45000,
    icon: "▦",
  },
  {
    id: "furniture",
    title: "Interior Furniture Package",
    subtitle: "Queen bed, sofa, dresser, wardrobe, rugs",
    price: 85000,
    icon: "◉",
  },
  {
    id: "glass-door",
    title: "Glass Sliding Door",
    subtitle: "Aluminum-framed 8mm tempered glass",
    price: 35000,
    icon: "◈",
  },
  {
    id: "porch",
    title: "Porch Swing & Table Set",
    subtitle: "Wooden swing + table + 2 bamboo stools",
    price: 18000,
    icon: "◐",
  },
  {
    id: "liner",
    title: "Premium Insulation Liner",
    subtitle: "Double-wall poly-cotton inner lining",
    price: 22000,
    icon: "▢",
  },
  {
    id: "bathroom",
    title: "Ensuite Bathroom Pod",
    subtitle: "Shower + toilet + vanity prefab unit",
    price: 95000,
    icon: "◊",
  },
];

const DELIVERY_ZONES = [
  { id: "local", label: "Within 200 km", perTent: 8000 },
  { id: "regional", label: "200–800 km", perTent: 18000 },
  { id: "pan", label: "Pan-India (800+ km)", perTent: 32000 },
] as const;

type DeliveryId = (typeof DELIVERY_ZONES)[number]["id"];

// Bulk discount tiers — applied to tent base + add-ons subtotal (not to delivery/install)
function bulkDiscountRate(qty: number): { rate: number; label: string } {
  if (qty >= 20) return { rate: 0.15, label: "20+ tents · 15% off" };
  if (qty >= 10) return { rate: 0.1, label: "10+ tents · 10% off" };
  if (qty >= 5) return { rate: 0.06, label: "5+ tents · 6% off" };
  if (qty >= 2) return { rate: 0.03, label: "2+ tents · 3% off" };
  return { rate: 0, label: "Single unit · no bulk discount" };
}

const fmtINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export default function PriceEstimator({
  basePrice,
  whatsappNumber = "919876543210",
  addons,
}: PriceEstimatorProps) {
  const ADDONS = addons && addons.length > 0 ? addons : DEFAULT_ADDONS;
  const [qty, setQty] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [delivery, setDelivery] = useState<DeliveryId>("regional");
  const [installation, setInstallation] = useState(false);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const breakdown = useMemo(() => {
    const addonPerTent = ADDONS.filter((a) => selected.has(a.id)).reduce(
      (s, a) => s + a.price,
      0
    );
    const tentSubtotal = (basePrice + addonPerTent) * qty;
    const { rate: discRate, label: discLabel } = bulkDiscountRate(qty);
    const discount = tentSubtotal * discRate;
    const afterDiscount = tentSubtotal - discount;

    const zone = DELIVERY_ZONES.find((z) => z.id === delivery)!;
    const deliveryCost = zone.perTent * qty;
    const installCost = installation ? 25000 * qty : 0;

    const gstBase = afterDiscount + deliveryCost + installCost;
    const gst = gstBase * 0.18;
    const grandTotal = gstBase + gst;

    return {
      addonPerTent,
      tentSubtotal,
      discount,
      discLabel,
      afterDiscount,
      deliveryCost,
      installCost,
      gst,
      grandTotal,
      perTent: grandTotal / qty,
    };
  }, [qty, selected, delivery, installation, basePrice, ADDONS]);

  const whatsappText = useMemo(() => {
    const addonLines = ADDONS.filter((a) => selected.has(a.id))
      .map((a) => `• ${a.title} (+${fmtINR(a.price)}/tent)`)
      .join("\n");
    const zoneLabel = DELIVERY_ZONES.find((z) => z.id === delivery)!.label;
    const lines = [
      "Hi GlampLux team, I built an estimate for the Safari Tent D2 Series:",
      "",
      `Quantity: ${qty} tent${qty > 1 ? "s" : ""}`,
      addonLines ? `Add-ons:\n${addonLines}` : "Add-ons: none",
      `Delivery: ${zoneLabel}`,
      `Installation crew: ${installation ? "Yes" : "No"}`,
      "",
      `Estimated total (incl. 18% GST): ${fmtINR(breakdown.grandTotal)}`,
      `Per tent: ${fmtINR(breakdown.perTent)}`,
      "",
      "Please share a formal quote & site-visit slot.",
    ].filter(Boolean);
    return encodeURIComponent(lines.join("\n"));
  }, [qty, selected, delivery, installation, breakdown, ADDONS]);

  return (
    <div className="relative">
      {/* Decorative glow */}
      <div className="absolute -inset-4 bg-gradient-to-br from-amber-400/10 via-emerald-400/5 to-transparent blur-2xl rounded-3xl pointer-events-none" />

      <div className="relative bg-white rounded-3xl border border-sand/70 shadow-xl shadow-charcoal/5 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-charcoal via-charcoal to-forest px-6 sm:px-8 py-6 sm:py-7 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block text-[10px] uppercase tracking-widest font-semibold text-amber-300 border border-amber-300/40 px-3 py-1 rounded-full mb-3">
                Live Price Estimate
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight">
                Build your configuration
              </h3>
              <p className="text-white/60 text-sm mt-1">
                Price updates live. GST included. Formal quote on request.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-wider text-white/50">Base</span>
              <span className="text-xl font-bold text-amber-300">
                {fmtINR(basePrice)}
              </span>
              <span className="text-[10px] text-white/40">per tent</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr]">
          {/* ─── LEFT: CONFIGURATOR ─── */}
          <div className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-sand/50">
            {/* Quantity */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-charcoal uppercase tracking-wide">
                  Quantity
                </label>
                <span className="text-xs text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                  {breakdown.discLabel}
                </span>
              </div>
              <div className="flex items-stretch gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-12 h-12 rounded-xl border border-sand bg-cream hover:bg-sand/30 text-charcoal font-bold text-xl transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <div className="flex-1 flex items-center justify-center bg-cream border border-sand rounded-xl">
                  <span className="text-2xl font-bold text-charcoal">
                    {qty}
                  </span>
                  <span className="text-xs text-charcoal-light ml-2">
                    tent{qty > 1 ? "s" : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="w-12 h-12 rounded-xl border border-sand bg-cream hover:bg-sand/30 text-charcoal font-bold text-xl transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              {/* Quick qty presets */}
              <div className="flex gap-2 mt-3">
                {[1, 2, 5, 10, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQty(n)}
                    className={`flex-1 text-xs font-semibold py-2 rounded-lg border transition-colors ${
                      qty === n
                        ? "bg-charcoal text-white border-charcoal"
                        : "bg-white text-charcoal-light border-sand hover:border-charcoal/30"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Add-ons */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-charcoal uppercase tracking-wide mb-3">
                Add-ons (per tent)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADDONS.map((a) => {
                  const on = selected.has(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggle(a.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        on
                          ? "bg-forest/5 border-forest shadow-sm"
                          : "bg-white border-sand hover:border-charcoal/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-lg ${
                              on ? "text-forest" : "text-charcoal-light"
                            }`}
                          >
                            {a.icon}
                          </span>
                          <span className="text-sm font-bold text-charcoal leading-tight">
                            {a.title}
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                            on
                              ? "bg-forest border-forest text-white"
                              : "bg-white border-sand"
                          }`}
                        >
                          {on && (
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              viewBox="0 0 24 24"
                            >
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-charcoal-light leading-snug pl-7 mb-2">
                        {a.subtitle}
                      </p>
                      <div className="pl-7 text-sm font-semibold text-forest">
                        +{fmtINR(a.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Delivery */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-charcoal uppercase tracking-wide mb-3">
                Delivery zone
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DELIVERY_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setDelivery(z.id)}
                    className={`p-3 rounded-xl border-2 text-left transition-colors ${
                      delivery === z.id
                        ? "bg-amber-50 border-amber-400"
                        : "bg-white border-sand hover:border-charcoal/20"
                    }`}
                  >
                    <div className="text-[11px] text-charcoal-light font-medium">
                      {z.label}
                    </div>
                    <div className="text-sm font-bold text-charcoal mt-0.5">
                      {fmtINR(z.perTent)}
                    </div>
                    <div className="text-[10px] text-charcoal-light">
                      per tent
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Installation crew */}
            <button
              type="button"
              onClick={() => setInstallation((v) => !v)}
              className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                installation
                  ? "bg-forest/5 border-forest"
                  : "bg-white border-sand hover:border-charcoal/20"
              }`}
            >
              <div className="flex items-center gap-3 text-left">
                <div
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                    installation
                      ? "bg-forest border-forest text-white"
                      : "bg-white border-sand"
                  }`}
                >
                  {installation && (
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-charcoal">
                    On-site installation crew
                  </div>
                  <div className="text-xs text-charcoal-light">
                    3-4 workers, full assembly in 6–8 hours
                  </div>
                </div>
              </div>
              <div className="text-sm font-semibold text-forest">
                +{fmtINR(25000)} / tent
              </div>
            </button>
          </div>

          {/* ─── RIGHT: SUMMARY ─── */}
          <div className="p-6 sm:p-8 bg-cream/50">
            <div className="text-xs uppercase tracking-widest font-semibold text-charcoal-light mb-4">
              Your estimate
            </div>

            <div className="space-y-2.5 text-sm mb-5">
              <Row
                label={`${qty} × Base tent`}
                value={basePrice * qty}
              />
              {breakdown.addonPerTent > 0 && (
                <Row
                  label={`${qty} × Add-ons`}
                  value={breakdown.addonPerTent * qty}
                />
              )}
              {breakdown.discount > 0 && (
                <Row
                  label="Bulk discount"
                  value={-breakdown.discount}
                  positive
                />
              )}
              <Row label="Delivery" value={breakdown.deliveryCost} />
              {breakdown.installCost > 0 && (
                <Row label="Installation" value={breakdown.installCost} />
              )}
              <div className="h-px bg-sand my-2" />
              <Row label="GST (18%)" value={breakdown.gst} muted />
            </div>

            {/* Grand total */}
            <div className="bg-white border border-sand rounded-2xl p-5 mb-4 shadow-sm">
              <div className="text-[11px] uppercase tracking-widest font-semibold text-charcoal-light mb-1">
                Grand total
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-charcoal leading-none">
                {fmtINR(breakdown.grandTotal)}
              </div>
              <div className="text-xs text-charcoal-light mt-2">
                ≈ {fmtINR(breakdown.perTent)} per tent · all taxes included
              </div>
            </div>

            {/* CTAs */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-5 py-4 rounded-xl transition-colors text-base shadow-lg shadow-emerald-500/20 mb-2.5"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Send estimate on WhatsApp
            </a>
            <a
              href="#enquire"
              className="w-full inline-flex items-center justify-center bg-white hover:bg-sand/30 border border-sand text-charcoal font-semibold px-5 py-3 rounded-xl transition-colors text-sm"
            >
              Request formal quote
            </a>

            <p className="text-[11px] text-charcoal-light text-center mt-4 leading-relaxed">
              Indicative estimate only. Final quote depends on site survey,
              custom sizes, and current material costs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  positive,
}: {
  label: string;
  value: number;
  muted?: boolean;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${muted ? "text-charcoal-light" : "text-charcoal"}`}>
        {label}
      </span>
      <span
        className={`font-semibold ${
          positive
            ? "text-emerald-600"
            : muted
              ? "text-charcoal-light"
              : "text-charcoal"
        }`}
      >
        {fmtINR(value)}
      </span>
    </div>
  );
}
