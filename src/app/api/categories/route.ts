import { getCatalog } from "@/lib/catalog";

/** Public category list. */
export async function GET() {
  const catalog = await getCatalog();
  return Response.json({
    categories: catalog.categories.map((c) => ({
      id: c.id,
      name: c.name,
      tagline: c.tagline,
      description: c.description,
      subcategories: c.subcategories,
      url: `/shop/${c.id}`,
      productCount: catalog.products.filter((p) => p.categoryId === c.id).length,
    })),
  });
}
