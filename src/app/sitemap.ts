import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { getRecipes } from "@/lib/recipes";
import { absoluteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, recipes] = await Promise.all([getCatalog(), getRecipes()]);
  const staticRoutes = ["/", "/shop", "/about", "/recipes", "/contact", "/faq", "/policies/privacy", "/policies/shipping", "/policies/returns", "/policies/terms"];
  return [
    ...staticRoutes.map((path) => ({ url: absoluteUrl(path), priority: path === "/" ? 1 : 0.6 })),
    ...catalog.categories.map((c) => ({ url: absoluteUrl(`/shop/${c.id}`), priority: 0.8 })),
    ...catalog.products.map((p) => ({ url: absoluteUrl(`/product/${p.slug}`), priority: 0.7 })),
    ...recipes.map((r) => ({ url: absoluteUrl(`/recipes/${r.slug}`), priority: 0.5 })),
  ];
}
