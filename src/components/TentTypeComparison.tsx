// Buyer-education comparison of the 4 dominant glamping structures.
// Server component (no "use client") — purely static rendering off the
// `tentTypes` data source. Renders a desktop table at md+ and a mobile
// card stack below md.

import { tentTypes, type TentTypeRow } from "@/data/tent-types";

const OUR_PILL = (
  <span className="ml-2 inline-flex items-center bg-forest text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full align-middle">
    Our Build
  </span>
);

function DesktopTable() {
  return (
    <div className="hidden lg:block bg-white rounded-xl overflow-hidden shadow-sm border border-sand/50">
      <table className="w-full text-sm">
        <thead className="bg-forest text-white">
          <tr className="text-left">
            <th className="px-5 py-3 font-semibold">Type</th>
            <th className="px-5 py-3 font-semibold">Best For</th>
            <th className="px-5 py-3 font-semibold whitespace-nowrap">Lifespan</th>
            <th className="px-5 py-3 font-semibold whitespace-nowrap">Setup Time</th>
            <th className="px-5 py-3 font-semibold whitespace-nowrap">Price Range</th>
            <th className="px-5 py-3 font-semibold whitespace-nowrap">Wind Rating</th>
            <th className="px-5 py-3 font-semibold">GlampLux Verdict</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sand/50">
          {tentTypes.map((t) => (
            <tr
              key={t.name}
              className={t.isOurs ? "bg-forest/5" : "bg-white"}
            >
              <td className={`px-5 py-4 align-top ${t.isOurs ? "font-bold text-charcoal" : "font-semibold text-charcoal"}`}>
                {t.name}
                {t.isOurs && OUR_PILL}
              </td>
              <td className="px-5 py-4 align-top text-charcoal-light">{t.bestFor}</td>
              <td className="px-5 py-4 align-top text-charcoal-light whitespace-nowrap">{t.lifespan}</td>
              <td className="px-5 py-4 align-top text-charcoal-light whitespace-nowrap">{t.setupTime}</td>
              <td className="px-5 py-4 align-top text-charcoal whitespace-nowrap font-medium">{t.priceRange}</td>
              <td className="px-5 py-4 align-top text-charcoal-light whitespace-nowrap">{t.windRating}</td>
              <td className={`px-5 py-4 align-top text-sm leading-relaxed ${t.isOurs ? "text-charcoal font-medium" : "text-charcoal-light"}`}>
                {t.verdict}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MobileCard({ t }: { t: TentTypeRow }) {
  const isOurs = t.isOurs;
  return (
    <div
      className={`rounded-xl p-5 shadow-sm ${
        isOurs
          ? "border-2 border-forest/40 bg-forest/5"
          : "border border-sand/50 bg-white"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className={`text-lg ${isOurs ? "font-bold text-charcoal" : "font-semibold text-charcoal"}`}>
          {t.name}
        </h3>
        {isOurs && (
          <span className="bg-forest text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
            Our Build
          </span>
        )}
      </div>

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-charcoal-light">Best For</dt>
          <dd className="text-charcoal text-right font-medium">{t.bestFor}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-charcoal-light">Lifespan</dt>
          <dd className="text-charcoal text-right font-medium">{t.lifespan}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-charcoal-light">Setup Time</dt>
          <dd className="text-charcoal text-right font-medium">{t.setupTime}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-charcoal-light">Price Range</dt>
          <dd className="text-charcoal text-right font-medium">{t.priceRange}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-charcoal-light">Wind Rating</dt>
          <dd className="text-charcoal text-right font-medium">{t.windRating}</dd>
        </div>
      </dl>

      <p className={`mt-4 pt-4 border-t border-sand/50 text-sm leading-relaxed ${isOurs ? "text-charcoal font-medium" : "text-charcoal-light"}`}>
        {t.verdict}
      </p>
    </div>
  );
}

export default function TentTypeComparison() {
  return (
    <>
      <DesktopTable />
      <div className="lg:hidden grid grid-cols-1 gap-4">
        {tentTypes.map((t) => (
          <MobileCard key={t.name} t={t} />
        ))}
      </div>
    </>
  );
}
