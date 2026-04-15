"use client";

import dynamic from "next/dynamic";

const SimpleTentModel = dynamic(() => import("@/components/SimpleTentModel"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] sm:h-[550px] lg:h-[650px] rounded-2xl bg-gradient-to-b from-sky-100 via-amber-50/30 to-green-50 flex items-center justify-center">
      <div className="text-forest font-medium animate-pulse">
        Loading 3D Model...
      </div>
    </div>
  ),
});

interface Props {
  width: number;
  length: number;
  ridgeHeight: number;
  wallHeight: number;
  accent: "amber" | "emerald" | "rose" | "sky";
}

export default function SimpleTent3DWrapper(props: Props) {
  return <SimpleTentModel {...props} />;
}
