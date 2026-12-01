import Link from "next/link";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { LOW_STOCK_THRESHOLD } from "@/config/shipping";
import { requireAdmin } from "@/lib/auth";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin("manageCatalog");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.toLowerCase() : "";
  const cat = typeof sp.category === "string" ? sp.category : "";
  const { categories, products } = await loadCatalogFromDb({ includeInactive: true });
  const list = products.filter((p) => (!cat || p.categoryId === cat) && (!q || `${p.name} ${p.slug}`.toLowerCase().includes(q)));

  return (
    <>
      <PageHeader title="Products" description={`${products.length} products in ${categories.length} categories`} actions={<ButtonLink href="/admin/products/new" variant="secondary" size="sm">Add product</ButtonLink>} />
      <form className="mb-5 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Search name or slug" aria-label="Search products" className="h-10 w-64 border border-forest/20 bg-white px-3 text-sm" />
        <select name="category" defaultValue={cat} aria-label="Filter by category" className="h-10 border border-forest/20 bg-white px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="submit" className="h-10 bg-forest px-4 text-xs font-semibold uppercase tracking-[0.12em] text-ivory">Filter</button>
      </form>
      <div className="overflow-x-auto border border-forest/10 bg-ivory">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-forest/10 text-[0.64rem] uppercase tracking-[0.12em] text-ink/50">
            <tr><th className="px-4 py-3">Product</th><th className="px-3">Category</th><th className="px-3">Variants</th><th className="px-3">Price</th><th className="px-3">Stock</th><th className="px-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {list.map((p) => {
              const live = p.variants.filter((v) => v.active);
              const prices = live.map((v) => v.price);
              const low = live.some((v) => v.trackInventory && v.stockQuantity <= LOW_STOCK_THRESHOLD);
              return (
                <tr key={p.id} className="hover:bg-gold/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${encodeURIComponent(p.id)}`} className="font-semibold text-forest hover:underline">{p.name}</Link>
                    <div className="text-xs text-ink/45">/{p.slug}{p.featured ? " · featured" : ""}{p.isNew ? " · new" : ""}{p.isSample ? " · sample" : ""}</div>
                  </td>
                  <td className="px-3">{categories.find((c) => c.id === p.categoryId)?.name ?? p.categoryId}</td>
                  <td className="px-3">{live.map((v) => v.label).join(", ")}</td>
                  <td className="px-3 tabular-nums">{prices.length ? (Math.min(...prices) === Math.max(...prices) ? formatPrice(prices[0]) : `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}`) : "—"}</td>
                  <td className={`px-3 tabular-nums ${low ? "font-semibold text-brown" : ""}`}>{live.map((v) => (v.trackInventory ? v.stockQuantity : "∞")).join(" / ")}</td>
                  <td className="px-3"><StatusPill status={p.active ? "approved" : "cancelled"} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-6 text-sm text-ink/60">No products match.</p>}
      </div>
    </>
  );
}
