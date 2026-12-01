import { getCatalog } from "@/lib/catalog";

/** Public catalogue (active products only). */
export async function GET() {
  const catalog = await getCatalog();
  return Response.json({
    source: catalog.source,
    products: catalog.products.map((p) => ({
      slug: p.slug,
      name: p.name,
      categoryId: p.categoryId,
      subcategoryId: p.subcategoryId,
      productType: p.productType,
      shortDescription: p.shortDescription,
      isSample: p.isSample,
      variants: p.variants
        .filter((v) => v.active)
        .map((v) => ({ id: v.id, sku: v.sku, label: v.label, measurementValue: v.measurementValue, unit: v.unit, price: v.price, compareAtPrice: v.compareAtPrice, inStock: !v.trackInventory || v.stockQuantity > 0 })),
    })),
  });
}
