import type { Metadata } from "next";
import ProductVariantPage from "@/components/ProductVariantPage";
import SimpleTent3DWrapper from "@/components/SimpleTent3DWrapper";
import { chitraBoutique } from "@/data/product-variants";

export const metadata: Metadata = {
  title: `${chitraBoutique.name} — ${chitraBoutique.tagline} | GlampLux`,
  description: chitraBoutique.shortDescription,
};

export default function ChitraBoutiquePage() {
  return (
    <ProductVariantPage
      product={chitraBoutique}
      model3d={
        <SimpleTent3DWrapper
          width={4}
          length={5}
          ridgeHeight={3.2}
          wallHeight={1.6}
          accent="rose"
        />
      }
    />
  );
}
