import { cacheLife, cacheTag } from "next/cache";
import { seedRecipes, type Recipe } from "@/data/recipes";
import { isDatabaseConfigured } from "@/lib/db";
import { listRecipesFromDb } from "@/lib/repos/recipes";

export const RECIPES_TAG = "recipes";

/**
 * Storefront recipes (active only), cached and tagged. Admin edits call updateTag("recipes").
 * Uses the database when configured, otherwise the starter recipes in src/data/recipes.ts.
 */
export async function getRecipes(): Promise<Recipe[]> {
  "use cache";
  cacheTag(RECIPES_TAG);
  cacheLife("max");
  if (!isDatabaseConfigured()) {
    return seedRecipes.map((r, i) => ({ ...r, active: true, sortOrder: r.sortOrder ?? (i + 1) * 10 }));
  }
  return listRecipesFromDb();
}

export async function getRecipe(slug: string): Promise<Recipe | undefined> {
  return (await getRecipes()).find((r) => r.slug === slug);
}
