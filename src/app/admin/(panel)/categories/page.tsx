import Link from "next/link";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth";
import { loadCatalogFromDb } from "@/lib/repos/catalog";

export const metadata = { title: "Categories" };

export default async function AdminCategories() {
  await requireAdmin("manageCatalog");
  const { categories, products } = await loadCatalogFromDb({ includeInactive: true });
  return (
    <>
      <PageHeader title="Categories" description="Order, describe and illustrate the collections shown in the shop and mega-menu." actions={<ButtonLink href="/admin/categories/new" variant="secondary" size="sm">Add category</ButtonLink>} />
      <div className="overflow-x-auto border border-forest/10 bg-ivory">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-forest/10 text-[0.64rem] uppercase tracking-[0.12em] text-ink/50">
            <tr><th className="px-4 py-3">Order</th><th className="px-3">Category</th><th className="px-3">Subcategories</th><th className="px-3">Products</th><th className="px-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 tabular-nums">{c.sortOrder}</td>
                <td className="px-3"><Link href={`/admin/categories/${c.id}`} className="font-semibold text-forest hover:underline">{c.name}</Link><div className="text-xs text-ink/45">/shop/{c.id}</div></td>
                <td className="px-3">{c.subcategories.map((s) => s.name).join(", ") || "—"}</td>
                <td className="px-3">{products.filter((p) => p.categoryId === c.id).length}</td>
                <td className="px-3"><StatusPill status={c.active ? "approved" : "cancelled"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
