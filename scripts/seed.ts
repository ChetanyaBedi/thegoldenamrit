/**
 * Loads the SAMPLE categories and products from src/data into the database.
 * Existing rows with the same IDs are overwritten; nothing else is touched.
 * Usage: npm run db:seed            (refuses to overwrite if products already exist)
 *        npm run db:seed -- --force (overwrite seed products anyway)
 */
import { seedCategories } from "../src/data/categories";
import { seedProducts } from "../src/data/products";
import { pool, query, withTransaction } from "../src/lib/db";
import { saveProduct, upsertCategory } from "../src/lib/repos/catalog";
import { importSeedRecipes } from "../src/lib/repos/recipes";

async function main() {
  const force = process.argv.includes("--force");
  const existing = await query<{ n: string }>(`SELECT count(*) AS n FROM products`);
  if (Number(existing[0].n) > 0 && !force) {
    console.log(`The database already has ${existing[0].n} products. Re-run with --force to overwrite the sample products.`);
    return;
  }
  await withTransaction(async (c) => {
    for (const cat of seedCategories) await upsertCategory(cat, c);
    for (const p of seedProducts) await saveProduct(p, c);
    const recipes = await importSeedRecipes(c);
    console.log(`✓ Imported ${recipes} starter recipe(s).`);
  });
  console.log(`✓ Seeded ${seedCategories.length} categories and ${seedProducts.length} SAMPLE products.`);
  console.log("  These are placeholders — edit or replace them in /admin/products before launch.");
}

main()
  .catch((err) => {
    console.error("✗ Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool().end());
