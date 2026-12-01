import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { EMPTY_LABEL, specsFor } from "@/lib/product-fields";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import type { Product } from "@/types/product";

export const metadata = { title: "Edit product" };

function blankProduct(categoryId: string): Product {
  return {
    id: "", slug: "", name: "", categoryId, subcategoryId: null, productType: "ground-spice", tagline: "", shortDescription: "", description: [],
    images: [], pack: { style: "pouch", tone: "terracotta", content: "powder", fill: "#C9A24A", lines: ["Product", "Name"] },
    specifications: specsFor("ground-spice"), label: { ...EMPTY_LABEL }, usage: [], storage: [], highlights: [],
    variants: [{ id: `new-${Date.now().toString(36)}`, sku: "", label: "100 g", measurementValue: 100, unit: "g", price: 0, compareAtPrice: null, mrp: null, stockQuantity: 0, trackInventory: true, image: null, active: true }],
    featured: false, isNew: true, active: false, isSample: false, relatedSlugs: [], frequentlyBoughtWith: [], bundleItems: [], seo: {}, sortOrder: 100,
  };
}

/** /admin/products/new creates; /admin/products/<id> edits. */
export default async function AdminProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin("manageCatalog");
  const { id } = await params;
  const { categories, products } = await loadCatalogFromDb({ includeInactive: true });
  const isNew = id === "new";
  const product = isNew ? blankProduct(categories[0]?.id ?? "") : products.find((p) => p.id === decodeURIComponent(id));
  if (!product) notFound();
  if (categories.length === 0) {
    return <p className="text-sm text-ink/70">Create a category first (Admin → Categories), or run <code>npm run db:seed</code>.</p>;
  }
  return (
    <>
      <PageHeader title={isNew ? "New product" : product.name} description={isNew ? "New products start hidden until you tick “Live on the storefront”." : `/product/${product.slug}`} />
      <ProductEditor key={product.id || "new"} initial={product} isNew={isNew} categories={categories} products={products.map((p) => ({ slug: p.slug, name: p.name, variants: p.variants }))} />
    </>
  );
}
