import Link from "next/link";
import { ImportStarterRecipes, RecipeVisibilityToggle } from "@/components/admin/RecipeEditor";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth";
import { listRecipesFromDb } from "@/lib/repos/recipes";

export const metadata = { title: "Recipes" };

export default async function AdminRecipes() {
  await requireAdmin("manageContent");
  const recipes = await listRecipesFromDb({ includeInactive: true });
  return (
    <>
      <PageHeader
        title="Recipes"
        description="Recipes appear on the homepage and /recipes, and link to the products used."
        actions={<ButtonLink href="/admin/recipes/new" variant="secondary" size="sm">Add recipe</ButtonLink>}
      />
      {recipes.length === 0 ? (
        <Panel title="No recipes yet">
          <p className="mb-4 text-sm text-ink/70">Start from the starter recipes (dal tadka, kadhi, chole and more), then edit them, or add your own.</p>
          <ImportStarterRecipes />
        </Panel>
      ) : (
        <div className="overflow-x-auto border border-forest/10 bg-ivory">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-forest/10 text-[0.64rem] uppercase tracking-[0.12em] text-ink/50">
              <tr><th className="px-4 py-3">Recipe</th><th className="px-3">Time</th><th className="px-3">Linked products</th><th className="px-3">Order</th><th className="px-3">Status</th><th className="px-3" /></tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {recipes.map((r) => (
                <tr key={r.slug} className="hover:bg-gold/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/recipes/${r.slug}`} className="font-semibold text-forest hover:underline">{r.title}</Link>
                    <div className="text-xs text-ink/45">/recipes/{r.slug}</div>
                  </td>
                  <td className="px-3">{r.approxMinutes} min</td>
                  <td className="px-3">{r.products.length}</td>
                  <td className="px-3 tabular-nums">{r.sortOrder}</td>
                  <td className="px-3"><StatusPill status={r.active ? "approved" : "cancelled"} /></td>
                  <td className="px-3 text-right"><RecipeVisibilityToggle slug={r.slug} active={r.active ?? true} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
