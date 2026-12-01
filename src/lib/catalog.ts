import { cacheLife, cacheTag } from "next/cache";
import { seedCategories } from "@/data/categories";
import { seedProducts } from "@/data/products";
import { isDatabaseConfigured } from "@/lib/db";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import type { Catalog } from "@/types/product";

export const CATALOG_TAG = "catalog";

function seedCatalog(): Catalog {
  const categories = seedCategories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder);
  return { categories, products: seedProducts.filter((p) => p.active), source: "seed" };
}

/**
 * The storefront catalogue (active categories & products only).
 * Cached and tagged; admin edits call updateTag("catalog") so changes appear immediately.
 * Falls back to the sample seed when no database is configured.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("max");
  return loadCatalog();
}

/** Uncached read — used by the server when pricing an order, so totals are never stale. */
export async function loadCatalog(): Promise<Catalog> {
  if (!isDatabaseConfigured()) return seedCatalog();
  const { categories, products } = await loadCatalogFromDb();
  return { categories, products, source: "database" };
}
