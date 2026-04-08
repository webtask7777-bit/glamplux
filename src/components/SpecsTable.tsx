interface Part {
  name: string;
  qty?: number;
  description: string;
  material?: string;
  role?: string;
  sizes?: string[];
}

export default function SpecsTable({
  title,
  parts,
  color,
}: {
  title: string;
  parts: Part[];
  color: "forest" | "brown" | "charcoal";
}) {
  const colorMap = {
    forest: {
      header: "bg-forest text-white",
      badge: "bg-forest/10 text-forest",
    },
    brown: {
      header: "bg-brown text-white",
      badge: "bg-brown/10 text-brown",
    },
    charcoal: {
      header: "bg-charcoal text-white",
      badge: "bg-charcoal/10 text-charcoal",
    },
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-sand/50">
      <div className={`${colorMap[color].header} px-6 py-3`}>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="divide-y divide-sand/50">
        {parts.map((part) => (
          <div key={part.name} className="px-6 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-charcoal">
                    {part.name}
                  </span>
                  {part.qty != null && (
                    <span className="text-xs font-medium bg-charcoal/10 text-charcoal px-1.5 py-0.5 rounded">
                      ×{part.qty}
                    </span>
                  )}
                  {part.material && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${colorMap[color].badge}`}
                    >
                      {part.material}
                    </span>
                  )}
                </div>
                <p className="text-sm text-charcoal-light">
                  {part.description}
                </p>
                {part.sizes && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {part.sizes.map((size) => (
                      <span
                        key={size}
                        className="text-xs bg-cream-dark px-2 py-1 rounded"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {part.role && (
                <span className="text-xs text-charcoal-light whitespace-nowrap">
                  {part.role}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
