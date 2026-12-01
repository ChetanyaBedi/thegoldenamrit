import type { PoolClient } from "pg";
import { query, toPaise, toRupees, withTransaction } from "@/lib/db";
import { EMPTY_LABEL } from "@/lib/product-fields";
import type { Category } from "@/types/category";
import type { Product, ProductVariant } from "@/types/product";

/* ── Row mapping ─────────────────────────────────────────────────────── */

interface CategoryRow {
  id: string; name: string; short_name: string; tagline: string; description: string; story: string[];
  accent: Category["accent"]; art: Category["art"]; image: Category["image"]; subcategories: Category["subcategories"];
  sort_order: number; active: boolean; seo: Category["seo"];
}

interface ProductRow {
  id: string; slug: string; name: string; category_id: string; subcategory_id: string | null; product_type: Product["productType"];
  tagline: string; short_description: string; description: string[]; images: Product["images"]; pack: Product["pack"];
  specifications: Product["specifications"]; food_label: Partial<Product["label"]>; usage: string[]; storage: string[];
  highlights: string[]; featured: boolean; is_new: boolean; active: boolean; is_sample: boolean; related_slugs: string[];
  frequently_bought_with: string[]; bundle_items: Product["bundleItems"]; seo: Product["seo"]; sort_order: number;
}

interface VariantRow {
  id: string; product_id: string; sku: string; label: string; measurement_value: string; unit: ProductVariant["unit"];
  price_paise: number; compare_at_paise: number | null; mrp_paise: number | null; stock_quantity: number;
  track_inventory: boolean; image: ProductVariant["image"]; active: boolean; sort_order: number;
}

const toCategory = (r: CategoryRow): Category => ({
  id: r.id, name: r.name, shortName: r.short_name, tagline: r.tagline, description: r.description, story: r.story,
  accent: r.accent, art: r.art, image: r.image, subcategories: r.subcategories, sortOrder: r.sort_order,
  active: r.active, seo: r.seo ?? {},
});

const toVariant = (r: VariantRow): ProductVariant => ({
  id: r.id, sku: r.sku, label: r.label, measurementValue: Number(r.measurement_value), unit: r.unit,
  price: toRupees(r.price_paise), compareAtPrice: r.compare_at_paise === null ? null : toRupees(r.compare_at_paise),
  mrp: r.mrp_paise === null ? null : toRupees(r.mrp_paise), stockQuantity: r.stock_quantity,
  trackInventory: r.track_inventory, image: r.image, active: r.active,
});

const toProduct = (r: ProductRow, variants: ProductVariant[]): Product => ({
  id: r.id, slug: r.slug, name: r.name, categoryId: r.category_id, subcategoryId: r.subcategory_id,
  productType: r.product_type, tagline: r.tagline, shortDescription: r.short_description, description: r.description,
  images: r.images, pack: r.pack, specifications: r.specifications, label: { ...EMPTY_LABEL, ...r.food_label },
  usage: r.usage, storage: r.storage, highlights: r.highlights, variants, featured: r.featured, isNew: r.is_new,
  active: r.active, isSample: r.is_sample, relatedSlugs: r.related_slugs, frequentlyBoughtWith: r.frequently_bought_with,
  bundleItems: r.bundle_items, seo: r.seo ?? {}, sortOrder: r.sort_order,
});

/* ── Reads ───────────────────────────────────────────────────────────── */

export async function loadCatalogFromDb(opts: { includeInactive?: boolean } = {}) {
  const active = opts.includeInactive ? "" : "WHERE active";
  const [cats, prods, vars] = await Promise.all([
    query<CategoryRow>(`SELECT * FROM categories ${active} ORDER BY sort_order, name`),
    query<ProductRow>(`SELECT * FROM products ${active} ORDER BY sort_order, name`),
    query<VariantRow>(`SELECT * FROM product_variants ORDER BY sort_order, price_paise`),
  ]);
  const byProduct = new Map<string, ProductVariant[]>();
  for (const v of vars) {
    const list = byProduct.get(v.product_id) ?? [];
    list.push(toVariant(v));
    byProduct.set(v.product_id, list);
  }
  const categories = cats.map(toCategory);
  const activeCategoryIds = new Set(categories.map((c) => c.id));
  const products = prods
    .filter((p) => opts.includeInactive || activeCategoryIds.has(p.category_id))
    .map((p) => toProduct(p, byProduct.get(p.id) ?? []));
  return { categories, products };
}

/* ── Writes ──────────────────────────────────────────────────────────── */

export async function upsertCategory(c: Category, client?: PoolClient): Promise<void> {
  const sql = `INSERT INTO categories (id, name, short_name, tagline, description, story, accent, art, image, subcategories, sort_order, active, seo, updated_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now())
    ON CONFLICT (id) DO UPDATE SET name=$2, short_name=$3, tagline=$4, description=$5, story=$6, accent=$7, art=$8,
      image=$9, subcategories=$10, sort_order=$11, active=$12, seo=$13, updated_at=now()`;
  const params = [c.id, c.name, c.shortName, c.tagline, c.description, JSON.stringify(c.story), c.accent, c.art,
    c.image ? JSON.stringify(c.image) : null, JSON.stringify(c.subcategories), c.sortOrder, c.active, JSON.stringify(c.seo)];
  if (client) await client.query(sql, params);
  else await query(sql, params);
}

/** Insert or update a product and replace its variants (variants in orders are snapshotted, so this is safe). */
export async function saveProduct(p: Product, client?: PoolClient): Promise<void> {
  const run = async (c: PoolClient) => {
    await c.query(
      `INSERT INTO products (id, slug, name, category_id, subcategory_id, product_type, tagline, short_description, description,
         images, pack, specifications, food_label, usage, storage, highlights, featured, is_new, active, is_sample, related_slugs,
         frequently_bought_with, bundle_items, seo, sort_order, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25, now())
       ON CONFLICT (id) DO UPDATE SET slug=$2, name=$3, category_id=$4, subcategory_id=$5, product_type=$6, tagline=$7,
         short_description=$8, description=$9, images=$10, pack=$11, specifications=$12, food_label=$13, usage=$14, storage=$15,
         highlights=$16, featured=$17, is_new=$18, active=$19, is_sample=$20, related_slugs=$21, frequently_bought_with=$22,
         bundle_items=$23, seo=$24, sort_order=$25, updated_at=now()`,
      [p.id, p.slug, p.name, p.categoryId, p.subcategoryId, p.productType, p.tagline, p.shortDescription,
        JSON.stringify(p.description), JSON.stringify(p.images), JSON.stringify(p.pack), JSON.stringify(p.specifications),
        JSON.stringify(p.label), JSON.stringify(p.usage), JSON.stringify(p.storage), JSON.stringify(p.highlights),
        p.featured, p.isNew, p.active, p.isSample, JSON.stringify(p.relatedSlugs), JSON.stringify(p.frequentlyBoughtWith),
        JSON.stringify(p.bundleItems), JSON.stringify(p.seo), p.sortOrder],
    );
    const keep = p.variants.map((v) => v.id);
    // Variants removed in the editor are deactivated rather than deleted, so stock history is preserved.
    await c.query(`UPDATE product_variants SET active = FALSE WHERE product_id = $1 AND NOT (id = ANY($2::text[]))`, [p.id, keep]);
    for (const [i, v] of p.variants.entries()) {
      await c.query(
        `INSERT INTO product_variants (id, product_id, sku, label, measurement_value, unit, price_paise, compare_at_paise, mrp_paise,
           stock_quantity, track_inventory, image, active, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (id) DO UPDATE SET product_id=$2, sku=$3, label=$4, measurement_value=$5, unit=$6, price_paise=$7,
           compare_at_paise=$8, mrp_paise=$9, stock_quantity=$10, track_inventory=$11, image=$12, active=$13, sort_order=$14`,
        [v.id, p.id, v.sku, v.label, v.measurementValue, v.unit, toPaise(v.price),
          v.compareAtPrice === null ? null : toPaise(v.compareAtPrice), v.mrp === null ? null : toPaise(v.mrp),
          v.stockQuantity, v.trackInventory, v.image ? JSON.stringify(v.image) : null, v.active, i],
      );
    }
  };
  if (client) await run(client);
  else await withTransaction(run);
}

/** Records a manual stock change made in the admin product editor. */
export async function recordStockAdjustments(changes: { variantId: string; change: number }[]): Promise<void> {
  for (const c of changes.filter((x) => x.change !== 0)) {
    await query(`INSERT INTO inventory_movements (variant_id, change, reason) VALUES ($1, $2, 'admin_adjustment')`, [c.variantId, c.change]);
  }
}

export async function setProductActive(id: string, active: boolean): Promise<void> {
  await query(`UPDATE products SET active = $2, updated_at = now() WHERE id = $1`, [id, active]);
}

/** Hard delete — only allowed when the product has never been ordered (orders keep snapshots either way). */
export async function deleteProduct(id: string): Promise<boolean> {
  const rows = await query<{ n: string }>(
    `SELECT count(*) AS n FROM order_items oi JOIN products p ON p.slug = oi.product_slug WHERE p.id = $1`,
    [id],
  );
  if (Number(rows[0]?.n ?? 0) > 0) return false;
  await query(`DELETE FROM products WHERE id = $1`, [id]);
  return true;
}

export async function countProductsInCategory(id: string): Promise<number> {
  const rows = await query<{ n: string }>(`SELECT count(*) AS n FROM products WHERE category_id = $1`, [id]);
  return Number(rows[0]?.n ?? 0);
}
