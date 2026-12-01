import { BrandIntro } from "@/components/home/BrandIntro";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { CombosShowcase } from "@/components/home/CombosShowcase";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { HingStory } from "@/components/home/HingStory";
import { Newsletter } from "@/components/home/Newsletter";
import { OilsShowcase } from "@/components/home/OilsShowcase";
import { PromoBanner } from "@/components/home/PromoBanner";
import { RecipeSection } from "@/components/home/RecipeSection";
import { SpicesShowcase } from "@/components/home/SpicesShowcase";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyGoldenAmrit } from "@/components/home/WhyGoldenAmrit";
import { getCatalog } from "@/lib/catalog";
import { featuredProducts, findCategory, productsInCategory } from "@/lib/catalog-utils";
import { getRecipes } from "@/lib/recipes";
import { getSiteSettings } from "@/lib/storefront";

export default async function HomePage() {
  const [catalog, recipes, settings] = await Promise.all([getCatalog(), getRecipes(), getSiteSettings()]);
  const spiceProducts = productsInCategory(catalog, "spices");
  const spicesForShowcase = [...spiceProducts.filter((p) => p.featured), ...spiceProducts.filter((p) => !p.featured)];
  return (
    <>
      <Hero />
      <BrandIntro />
      <CategoryShowcase categories={catalog.categories} />
      <PromoBanner banner={settings.promoBanner} className="pb-24" />
      <FeaturedProducts products={featuredProducts(catalog, 8)} />
      <HingStory />
      <OilsShowcase category={findCategory(catalog, "oils")} products={productsInCategory(catalog, "oils")} />
      <SpicesShowcase spices={findCategory(catalog, "spices")} wholeSpices={findCategory(catalog, "whole-spices")} products={spicesForShowcase} />
      <WhyGoldenAmrit />
      <RecipeSection recipes={recipes.slice(0, 4)} />
      <CombosShowcase products={productsInCategory(catalog, "combos")} />
      <Testimonials />
      <Newsletter />
    </>
  );
}
