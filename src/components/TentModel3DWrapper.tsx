"use client";

import dynamic from "next/dynamic";

const TentModel3D = dynamic(() => import("@/components/TentModel3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] sm:h-[600px] lg:h-[700px] rounded-2xl bg-gradient-to-b from-sky-200 to-green-100 flex items-center justify-center">
      <div className="text-forest font-medium animate-pulse">
        Loading 3D Model...
      </div>
    </div>
  ),
});

export default function TentModel3DWrapper() {
  return <TentModel3D />;
}
