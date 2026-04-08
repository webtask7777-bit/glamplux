export default function DimensionDiagram() {
  return (
    <div className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border border-sand/50">
      <h3 className="text-lg font-bold text-charcoal mb-6">
        Tent Dimensions
      </h3>
      <div className="flex justify-center">
        <svg
          viewBox="0 0 500 350"
          className="w-full max-w-lg"
          fill="none"
          stroke="currentColor"
        >
          {/* Ground line */}
          <line
            x1="50"
            y1="280"
            x2="450"
            y2="280"
            strokeWidth="2"
            className="text-charcoal"
          />

          {/* Left wall */}
          <line
            x1="100"
            y1="280"
            x2="100"
            y2="160"
            strokeWidth="2"
            className="text-forest"
          />

          {/* Right wall */}
          <line
            x1="400"
            y1="280"
            x2="400"
            y2="160"
            strokeWidth="2"
            className="text-forest"
          />

          {/* Left roof slope */}
          <line
            x1="100"
            y1="160"
            x2="250"
            y2="50"
            strokeWidth="2"
            className="text-brown"
          />

          {/* Right roof slope */}
          <line
            x1="400"
            y1="160"
            x2="250"
            y2="50"
            strokeWidth="2"
            className="text-brown"
          />

          {/* Ridge beam dot */}
          <circle cx="250" cy="50" r="4" fill="#8B6914" />

          {/* Width dimension */}
          <line
            x1="100"
            y1="310"
            x2="400"
            y2="310"
            strokeWidth="1"
            strokeDasharray="4"
            className="text-charcoal-light"
          />
          <line
            x1="100"
            y1="305"
            x2="100"
            y2="315"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <line
            x1="400"
            y1="305"
            x2="400"
            y2="315"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <text
            x="250"
            y="330"
            textAnchor="middle"
            fill="#4A4A4A"
            fontSize="13"
            fontWeight="600"
            stroke="none"
          >
            5000 mm (Width)
          </text>

          {/* Wall height dimension */}
          <line
            x1="60"
            y1="280"
            x2="60"
            y2="160"
            strokeWidth="1"
            strokeDasharray="4"
            className="text-charcoal-light"
          />
          <line
            x1="55"
            y1="280"
            x2="65"
            y2="280"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <line
            x1="55"
            y1="160"
            x2="65"
            y2="160"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <text
            x="45"
            y="225"
            textAnchor="middle"
            fill="#4A4A4A"
            fontSize="11"
            fontWeight="600"
            stroke="none"
            transform="rotate(-90, 45, 225)"
          >
            1695 mm (Wall)
          </text>

          {/* Total height dimension */}
          <line
            x1="440"
            y1="280"
            x2="440"
            y2="50"
            strokeWidth="1"
            strokeDasharray="4"
            className="text-charcoal-light"
          />
          <line
            x1="435"
            y1="280"
            x2="445"
            y2="280"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <line
            x1="435"
            y1="50"
            x2="445"
            y2="50"
            strokeWidth="1.5"
            className="text-charcoal-light"
          />
          <text
            x="465"
            y="170"
            textAnchor="middle"
            fill="#4A4A4A"
            fontSize="11"
            fontWeight="600"
            stroke="none"
            transform="rotate(-90, 465, 170)"
          >
            4308 mm (Total Height)
          </text>

          {/* Labels */}
          <text
            x="250"
            y="42"
            textAnchor="middle"
            fill="#8B6914"
            fontSize="11"
            fontWeight="700"
            stroke="none"
          >
            Ridge Beam
          </text>
          <text
            x="165"
            y="115"
            textAnchor="middle"
            fill="#2D5016"
            fontSize="10"
            fontWeight="600"
            stroke="none"
            transform="rotate(-36, 165, 115)"
          >
            Rafter
          </text>
          <text
            x="88"
            y="230"
            textAnchor="end"
            fill="#2D5016"
            fontSize="10"
            fontWeight="600"
            stroke="none"
          >
            Pole
          </text>
        </svg>
      </div>
    </div>
  );
}
