"use client";

import { useState } from "react";
import { product } from "@/data/safari-tent-b-series";
import SpecsTable from "./SpecsTable";

type SewingPlanData = typeof product.sewingPlan;

export default function SewingPlan({ data }: { data: SewingPlanData }) {
  const [activeTab, setActiveTab] = useState<"cutting" | "seams" | "assembly" | "qc">("cutting");
  const [expandedStep, setExpandedStep] = useState<number | null>(0);

  const tabs = [
    { id: "cutting" as const, label: "Cutting Layout", labelHi: "Katai" },
    { id: "seams" as const, label: "Seams & Stitching", labelHi: "Silai" },
    { id: "assembly" as const, label: "Assembly Order", labelHi: "Kramsha" },
    { id: "qc" as const, label: "QC & Materials", labelHi: "Quality" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-charcoal mb-2">
          Sewing & Stitching Plan
        </h2>
        <p className="text-charcoal-light">
          Complete fabric cutting, seam specifications, and assembly guide for manufacturing.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-forest text-white"
                : "bg-cream border border-sand/50 text-charcoal hover:bg-cream-dark"
            }`}
          >
            {tab.label}
            <span className="text-xs ml-1 opacity-60">({tab.labelHi})</span>
          </button>
        ))}
      </div>

      {/* ─── Cutting Layout ─── */}
      {activeTab === "cutting" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpecsTable
            title="Fabric Cutting Panels (Kapda Katai)"
            parts={data.cutting}
            color="forest"
          />
          <SpecsTable
            title="Sewing Hardware (Silai Fittings)"
            parts={data.sewingHardware}
            color="brown"
          />
        </div>
      )}

      {/* ─── Seams & Stitching ─── */}
      {activeTab === "seams" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpecsTable
            title="Seam Types (Silai ke Prakar)"
            parts={data.seams}
            color="forest"
          />
          <SpecsTable
            title="Thread & Stitch Specs (Dhaga & Sui)"
            parts={data.stitchingSpecs}
            color="charcoal"
          />
        </div>
      )}

      {/* ─── Assembly Order ─── */}
      {activeTab === "assembly" && (
        <div className="space-y-3">
          {data.assemblySteps.map((step, idx) => (
            <div key={step.step} className="bg-white rounded-xl overflow-hidden shadow-sm border border-sand/50">
              <button
                onClick={() => setExpandedStep(expandedStep === idx ? null : idx)}
                className="w-full flex items-center gap-4 px-6 py-4 text-left group"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${
                  expandedStep === idx ? "bg-forest text-white" : "bg-cream text-charcoal"
                }`}>
                  {step.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-charcoal group-hover:text-forest transition-colors">
                    {step.title}
                  </div>
                  <div className="text-xs text-charcoal-light">{step.titleEn}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                  step.seam.includes("Felled") ? "bg-forest/10 text-forest" :
                  step.seam.includes("French") ? "bg-blue-100 text-blue-700" :
                  step.seam.includes("PU") ? "bg-sky-100 text-sky-700" :
                  "bg-brown/10 text-brown"
                }`}>
                  {step.seam}
                </span>
                <svg
                  className={`w-5 h-5 text-charcoal-light shrink-0 transition-transform duration-200 ${
                    expandedStep === idx ? "rotate-180" : ""
                  }`}
                  fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                >
                  <path d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-200 ${
                expandedStep === idx ? "max-h-[500px] pb-4" : "max-h-0"
              }`}>
                <div className="px-6 ml-12">
                  <p className="text-sm text-charcoal-light mb-3">{step.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-cream rounded-lg p-3">
                      <div className="text-xs font-semibold text-charcoal mb-1.5">Tools:</div>
                      <div className="flex flex-wrap gap-1">
                        {step.tools.map((t) => (
                          <span key={t} className="text-xs bg-white px-2 py-0.5 rounded border border-sand/50">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="text-xs font-semibold text-green-800 mb-1.5">QC Check:</div>
                      <p className="text-xs text-green-700">{step.qcCheck}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── QC & Materials ─── */}
      {activeTab === "qc" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* QC Checklist */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-sand/50">
            <h3 className="font-bold text-charcoal mb-4">Quality Control Checklist</h3>
            <div className="space-y-2">
              {data.qcChecklist.map((item, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="w-5 h-5 rounded border-2 border-forest/30 shrink-0 mt-0.5 flex items-center justify-center">
                    <span className="text-xs text-forest/50">&#10003;</span>
                  </div>
                  <span className="text-charcoal-light">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Material Summary using SpecsTable */}
          <SpecsTable
            title="Material Requirement (Saamaan)"
            parts={data.materials}
            color="forest"
          />
        </div>
      )}
    </div>
  );
}
