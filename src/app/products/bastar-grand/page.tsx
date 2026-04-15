import type { Metadata } from "next";
import ProductVariantPage from "@/components/ProductVariantPage";
import SimpleTent3DWrapper from "@/components/SimpleTent3DWrapper";
import { bastarGrand } from "@/data/product-variants";

export const metadata: Metadata = {
  title: `${bastarGrand.name} — ${bastarGrand.tagline} | GlampLux`,
  description: bastarGrand.shortDescription,
};

export default function BastarGrandPage() {
  return (
    <ProductVariantPage
      product={bastarGrand}
      model3d={
        <SimpleTent3DWrapper
          width={6}
          length={9}
          ridgeHeight={5.2}
          wallHeight={2.0}
          accent="amber"
        />
      }
    />
  );
}
