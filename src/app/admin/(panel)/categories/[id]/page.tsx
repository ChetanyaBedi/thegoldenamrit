import { notFound } from "next/navigation";
import { CategoryEditor } from "@/components/admin/CategoryEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import type { Category } from "@/types/category";

export const metadata = { title: "Edit category" };

const blank: Category = {
  id: "", name: "", shortName: "", tagline: "", description: "", story: [], accent: "gold", art: "spices",
  image: null, subcategories: [], sortOrder: 50, active: false, seo: {},
};

export default async function AdminCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireAdmin("manageCatalog");
  const { id } = await params;
  const isNew = id === "new";
  const category = isNew ? blank : (await loadCatalogFromDb({ includeInactive: true })).categories.find((c) => c.id === id);
  if (!category) notFound();
  return (
    <>
      <PageHeader title={isNew ? "New category" : category.name} />
      <CategoryEditor key={category.id || "new"} initial={category} isNew={isNew} />
    </>
  );
}
