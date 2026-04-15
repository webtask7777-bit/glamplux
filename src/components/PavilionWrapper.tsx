"use client";

import dynamic from "next/dynamic";

const PavilionModel = dynamic(() => import("@/components/PavilionModel"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] sm:h-[550px] lg:h-[650px] rounded-2xl bg-gradient-to-b from-emerald-50 via-cream to-cream flex items-center justify-center">
      <div className="text-forest font-medium animate-pulse">
        Loading 3D Model...
      </div>
    </div>
  ),
});

interface Props {
  side: number;
  ridgeHeight: number;
  wallHeight: number;
  accent: "amber" | "emerald" | "rose" | "sky";
}

export default function PavilionWrapper(props: Props) {
  return <PavilionModel {...props} />;
}
