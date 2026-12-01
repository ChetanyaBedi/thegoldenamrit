import { notFound } from "next/navigation";
import { RecipeEditor } from "@/components/admin/RecipeEditor";
import { PageHeader } from "@/components/admin/ui";
import type { Recipe } from "@/data/recipes";
import { requireAdmin } from "@/lib/auth";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import { getRecipeFromDb } from "@/lib/repos/recipes";

export const metadata = { title: "Edit recipe" };

const blank: Recipe = {
  slug: "",
  title: "",
  description: "",
  approxMinutes: 30,
  serves: "2–3",
  art: { food: "#E2A93B", foodDeep: "#B9781F", garnish: "coriander" },
  products: [],
  hingTip: "",
  ingredients: [],
  steps: [],
  active: false,
  sortOrder: 100,
};

export default async function AdminRecipePage({ params }: PageProps<"/admin/recipes/[slug]">) {
  await requireAdmin("manageContent");
  const { slug } = await params;
  const isNew = slug === "new";
  const [recipe, catalog] = await Promise.all([isNew ? blank : getRecipeFromDb(slug), loadCatalogFromDb({ includeInactive: true })]);
  if (!recipe) notFound();
  const categoryName = new Map(catalog.categories.map((c) => [c.id, c.name]));
  const products = catalog.products.map((p) => ({ slug: p.slug, name: p.name, category: categoryName.get(p.categoryId) ?? p.categoryId }));
  return (
    <>
      <PageHeader title={isNew ? "New recipe" : recipe.title} />
      <RecipeEditor key={recipe.slug || "new"} initial={recipe} isNew={isNew} products={products} />
    </>
  );
}
