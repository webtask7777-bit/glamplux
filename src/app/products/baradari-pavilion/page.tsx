import type { Metadata } from "next";
import ProductVariantPage from "@/components/ProductVariantPage";
import PavilionWrapper from "@/components/PavilionWrapper";
import { baradariPavilion } from "@/data/product-variants";

export const metadata: Metadata = {
  title: `${baradariPavilion.name} — ${baradariPavilion.tagline} | GlampLux`,
  description: baradariPavilion.shortDescription,
};

export default function BaradariPavilionPage() {
  return (
    <ProductVariantPage
      product={baradariPavilion}
      model3d={
        <PavilionWrapper
          side={6}
          ridgeHeight={4.5}
          wallHeight={2.4}
          accent="emerald"
        />
      }
    />
  );
}
