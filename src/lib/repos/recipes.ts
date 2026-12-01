import type { PoolClient } from "pg";
import { seedRecipes, type Recipe } from "@/data/recipes";
import { query } from "@/lib/db";

/** Recipe persistence (server only). The recipe body is stored as JSONB; slug, order and visibility are columns. */

interface RecipeRow {
  slug: string;
  data: Omit<Recipe, "slug" | "active" | "sortOrder">;
  sort_order: number;
  active: boolean;
}

/** Run on the given transaction client, or on the shared pool. */
async function exec(client: PoolClient | undefined, text: string, params: unknown[]): Promise<unknown[]> {
  return client ? (await client.query(text, params)).rows : query(text, params);
}

const fromRow = (r: RecipeRow): Recipe => ({ ...r.data, slug: r.slug, active: r.active, sortOrder: r.sort_order });

function body(recipe: Recipe) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { slug, active, sortOrder, ...data } = recipe;
  return data;
}

export async function listRecipesFromDb({ includeInactive = false } = {}): Promise<Recipe[]> {
  const rows = await query<RecipeRow>(
    `SELECT slug, data, sort_order, active FROM recipes ${includeInactive ? "" : "WHERE active"} ORDER BY sort_order, slug`,
  );
  return rows.map(fromRow);
}

export async function getRecipeFromDb(slug: string): Promise<Recipe | null> {
  const rows = await query<RecipeRow>(`SELECT slug, data, sort_order, active FROM recipes WHERE slug = $1`, [slug]);
  return rows[0] ? fromRow(rows[0]) : null;
}

/** Insert or update. When `originalSlug` differs, the recipe is renamed. */
export async function saveRecipe(recipe: Recipe, originalSlug?: string | null, client?: PoolClient): Promise<void> {
  const params = [recipe.slug, JSON.stringify(body(recipe)), recipe.sortOrder ?? 100, recipe.active ?? true];
  if (originalSlug && originalSlug !== recipe.slug) {
    await exec(client, `UPDATE recipes SET slug = $1, data = $2, sort_order = $3, active = $4, updated_at = now() WHERE slug = $5`, [...params, originalSlug]);
    return;
  }
  await exec(
    client,
    `INSERT INTO recipes (slug, data, sort_order, active, updated_at) VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (slug) DO UPDATE SET data = $2, sort_order = $3, active = $4, updated_at = now()`,
    params,
  );
}

export async function deleteRecipe(slug: string): Promise<void> {
  await query(`DELETE FROM recipes WHERE slug = $1`, [slug]);
}

export async function setRecipeActive(slug: string, active: boolean): Promise<void> {
  await query(`UPDATE recipes SET active = $2, updated_at = now() WHERE slug = $1`, [slug, active]);
}

export async function recipeCount(): Promise<number> {
  const rows = await query<{ n: string }>(`SELECT count(*) AS n FROM recipes`);
  return Number(rows[0]?.n ?? 0);
}

/** Copies the starter recipes into the database. Existing slugs are left untouched. */
export async function importSeedRecipes(client?: PoolClient): Promise<number> {
  let added = 0;
  for (const [i, r] of seedRecipes.entries()) {
    const rows = await exec(
      client,
      `INSERT INTO recipes (slug, data, sort_order, active) VALUES ($1, $2, $3, TRUE) ON CONFLICT (slug) DO NOTHING RETURNING slug`,
      [r.slug, JSON.stringify(body(r)), r.sortOrder ?? (i + 1) * 10],
    );
    if (rows.length) added++;
  }
  return added;
}
