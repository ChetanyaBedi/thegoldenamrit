import { LOW_STOCK_THRESHOLD } from "@/config/shipping";
import type { Category } from "@/types/category";
import type { Availability, Catalog, Product, ProductVariant } from "@/types/product";

/** Pure catalogue helpers — safe to use in both server and client components. */

export function availabilityOf(v: ProductVariant): Availability {
  if (!v.active) return "out_of_stock";
  if (!v.trackInventory) return "in_stock";
  if (v.stockQuantity <= 0) return "out_of_stock";
  if (v.stockQuantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: "In stock",
  low_stock: "Few left",
  out_of_stock: "Out of stock",
};

export function activeVariants(p: Product): ProductVariant[] {
  return p.variants.filter((v) => v.active);
}

export function defaultVariant(p: Product): ProductVariant {
  const list = activeVariants(p);
  return list.find((v) => availabilityOf(v) !== "out_of_stock") ?? list[0] ?? p.variants[0];
}

export function isPurchasable(p: Product): boolean {
  return activeVariants(p).some((v) => availabilityOf(v) !== "out_of_stock");
}

export function lowestPrice(p: Product): number {
  const prices = activeVariants(p).map((v) => v.price);
  return prices.length ? Math.min(...prices) : 0;
}

export function findProduct(catalog: Pick<Catalog, "products">, slug: string): Product | undefined {
  return catalog.products.find((p) => p.slug === slug);
}

export function findVariant(p: Product, variantId: string): ProductVariant | undefined {
  return p.variants.find((v) => v.id === variantId);
}

export function findCategory(catalog: Pick<Catalog, "categories">, id: string): Category | undefined {
  return catalog.categories.find((c) => c.id === id);
}

export function productsInCategory(catalog: Catalog, categoryId: string): Product[] {
  return catalog.products.filter((p) => p.categoryId === categoryId);
}

export function featuredProducts(catalog: Catalog, limit = 8): Product[] {
  return catalog.products.filter((p) => p.featured).slice(0, limit);
}

function bySlugs(catalog: Catalog, slugs: string[], exclude: string): Product[] {
  return slugs
    .filter((s) => s !== exclude)
    .map((s) => findProduct(catalog, s))
    .filter((p): p is Product => Boolean(p));
}

/** Manually configured related products, topped up with others from the same category. */
export function relatedProducts(catalog: Catalog, product: Product, limit = 4): Product[] {
  const picked = bySlugs(catalog, product.relatedSlugs, product.slug);
  for (const p of catalog.products) {
    if (picked.length >= limit) break;
    if (p.slug !== product.slug && p.categoryId === product.categoryId && !picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, limit);
}

/** "Frequently bought together" — configured pairings only; no invented analytics. */
export function frequentlyBoughtWith(catalog: Catalog, product: Product, limit = 2): Product[] {
  return bySlugs(catalog, product.frequentlyBoughtWith, product.slug).filter(isPurchasable).slice(0, limit);
}

/** Combos that include this product. */
export function combosContaining(catalog: Catalog, product: Product): Product[] {
  return catalog.products.filter((p) => p.bundleItems.some((b) => b.productSlug === product.slug));
}

export const ACCENTS: Record<Category["accent"], { bg: string; ink: string; soft: string }> = {
  gold: { bg: "#183B2B", ink: "#E4C97F", soft: "#F4E9D0" },
  terracotta: { bg: "#6E2E1C", ink: "#F0C9A6", soft: "#F6E3D6" },
  amber: { bg: "#5A3A12", ink: "#F2CB78", soft: "#F7EBCF" },
  botanical: { bg: "#2E3B25", ink: "#D6DFB8", soft: "#EBEFDF" },
  sage: { bg: "#3E4A36", ink: "#DCE4CF", soft: "#EEF1E8" },
  forest: { bg: "#0E2519", ink: "#E4C97F", soft: "#EFE2C4" },
};
