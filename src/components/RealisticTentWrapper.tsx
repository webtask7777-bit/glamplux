"use client";

import dynamic from "next/dynamic";

const RealisticTentModel = dynamic(
  () => import("@/components/RealisticTentModel"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] sm:h-[600px] lg:h-[700px] rounded-2xl bg-gradient-to-b from-amber-50 to-green-50 flex items-center justify-center">
        <div className="text-forest font-medium animate-pulse">
          Loading Realistic 3D Model...
        </div>
      </div>
    ),
  }
);

export default function RealisticTentWrapper() {
  return <RealisticTentModel />;
}
