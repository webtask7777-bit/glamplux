"use client";

import { useState } from "react";

interface ROIDefaults {
  perNightRate: number;
  occupancyPercent: number;
  numberOfTents: number;
  investmentPerTent: number;
}

export default function ROICalculator({ defaults }: { defaults: ROIDefaults }) {
  const [rate, setRate] = useState(defaults.perNightRate);
  const [occ, setOcc] = useState(defaults.occupancyPercent);
  const [tents, setTents] = useState(defaults.numberOfTents);
  const [invest, setInvest] = useState(defaults.investmentPerTent);

  const annualRevenue = rate * (occ / 100) * 365 * tents;
  const totalInvestment = invest * tents;
  const yearOneNet = annualRevenue - totalInvestment;
  const roi = totalInvestment > 0 ? ((annualRevenue - totalInvestment) / totalInvestment) * 100 : 0;
  const paybackMonths = annualRevenue > 0 ? (totalInvestment / annualRevenue) * 12 : 0;

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="max-w-4xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Per Night Rate</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-light text-sm">&#8377;</span>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full pl-7 pr-3 py-3 rounded-xl border border-sand bg-cream text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Occupancy %</label>
          <input
            type="number"
            value={occ}
            min={0}
            max={100}
            onChange={(e) => setOcc(Number(e.target.value))}
            className="w-full px-3 py-3 rounded-xl border border-sand bg-cream text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Number of Tents</label>
          <input
            type="number"
            value={tents}
            min={1}
            onChange={(e) => setTents(Number(e.target.value))}
            className="w-full px-3 py-3 rounded-xl border border-sand bg-cream text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal mb-1">Investment / Tent</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-light text-sm">&#8377;</span>
            <input
              type="number"
              value={invest}
              onChange={(e) => setInvest(Number(e.target.value))}
              className="w-full pl-7 pr-3 py-3 rounded-xl border border-sand bg-cream text-charcoal font-medium focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-forest to-forest-light rounded-2xl p-6 text-white">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-white/60 text-xs mb-1">Annual Revenue</div>
            <div className="text-xl sm:text-2xl font-bold">{fmt(annualRevenue)}</div>
          </div>
          <div>
            <div className="text-white/60 text-xs mb-1">Total Investment</div>
            <div className="text-xl sm:text-2xl font-bold">{fmt(totalInvestment)}</div>
          </div>
          <div>
            <div className="text-white/60 text-xs mb-1">Year 1 Net</div>
            <div className={`text-xl sm:text-2xl font-bold ${yearOneNet >= 0 ? "text-green-300" : "text-red-300"}`}>
              {fmt(yearOneNet)}
            </div>
          </div>
          <div>
            <div className="text-white/60 text-xs mb-1">Payback Period</div>
            <div className="text-xl sm:text-2xl font-bold">
              {paybackMonths < 12 ? `${paybackMonths.toFixed(1)} months` : `${(paybackMonths / 12).toFixed(1)} years`}
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
          <span className="text-white/70 text-sm">Return on Investment (ROI)</span>
          <span className={`text-2xl font-bold ${roi >= 0 ? "text-green-300" : "text-red-300"}`}>
            {roi.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
}
