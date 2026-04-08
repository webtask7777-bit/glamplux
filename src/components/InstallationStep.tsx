interface StepProps {
  step: number;
  title: string;
  description: string;
  tools: string[];
  isLast?: boolean;
}

export default function InstallationStep({
  step,
  title,
  description,
  tools,
  isLast,
}: StepProps) {
  return (
    <div className="flex gap-4 sm:gap-6">
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-forest text-white flex items-center justify-center font-bold text-lg shrink-0">
          {step}
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-forest/20 mt-2" />}
      </div>
      <div className={`pb-8 ${isLast ? "" : ""}`}>
        <h3 className="text-lg font-bold text-charcoal mb-2">{title}</h3>
        <p className="text-charcoal-light leading-relaxed mb-3">
          {description}
        </p>
        <div className="flex flex-wrap gap-2">
          {tools.map((tool) => (
            <span
              key={tool}
              className="text-xs bg-cream-dark text-charcoal-light px-3 py-1 rounded-full border border-sand"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
