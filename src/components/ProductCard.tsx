import Link from "next/link";

export default function ProductCard() {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-sand/50 hover:shadow-xl transition-shadow">
      <div className="bg-gradient-to-br from-forest/10 to-brown/10 p-8 flex items-center justify-center h-64">
        <svg
          className="w-32 h-32 text-forest/40"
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
      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium bg-forest/10 text-forest px-2 py-1 rounded-full">
            B Series
          </span>
          <span className="text-xs font-medium bg-brown/10 text-brown px-2 py-1 rounded-full">
            Premium
          </span>
        </div>
        <h3 className="text-xl font-bold text-charcoal mb-2">
          Safari Tent B Series
        </h3>
        <p className="text-sm text-charcoal-light mb-4 leading-relaxed">
          5m wide, 4.3m tall premium glamping tent with wooden frame, waterproof
          roof, and easy modular assembly.
        </p>
        <div className="flex items-center gap-4 text-xs text-charcoal-light mb-4">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
            </svg>
            5m &times; 4.3m
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Weatherproof
          </span>
        </div>
        <Link
          href="/products/safari-tent-b-series"
          className="block text-center bg-forest hover:bg-forest-light text-white font-medium py-3 rounded-xl transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
