import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Container } from "@/components/ui/Container";
import { Loader } from "@/components/ui/Loader";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";
import { PromoBanner } from "@/components/home/PromoBanner";
import { getBestSellers, getSiteSettings } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Shop hing, spices and masalas, traditional cooking oils, whole spices, kitchen essentials and gift boxes from The Golden Amrit.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [bestSellers, settings] = await Promise.all([getBestSellers(), getSiteSettings()]);
  return (
    <>
    <PromoBanner banner={settings.promoBanner} className="pt-10" />
    <Container className="pb-24 pt-14 sm:pt-20">
      <SectionHeading
        as="h1"
        eyebrow="The Collection"
        title="Shop All Products"
        intro="Hing, spices, oils and the whole ingredients of an Indian kitchen, under one golden roof."
      />
      {siteConfig.content.catalogueIsSample && (
        <SampleNotice className="mt-6 max-w-2xl">
          Preview catalogue: products, sizes, prices and stock levels are sample data, not confirmed inventory.
        </SampleNotice>
      )}
      <div className="mt-10">
        <Suspense fallback={<Loader label="Loading the collection" className="py-32" />}>
          <ProductBrowser bestSellers={bestSellers} />
        </Suspense>
      </div>
    </Container>
    </>
  );
}
