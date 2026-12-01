import { CouponForm, CouponToggle } from "@/components/admin/AdminForms";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { loadCatalogFromDb } from "@/lib/repos/catalog";
import { listCoupons } from "@/lib/repos/coupons";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Coupons" };

export default async function AdminCoupons() {
  await requireAdmin("manageCoupons");
  const [coupons, { categories }] = await Promise.all([listCoupons(), loadCatalogFromDb({ includeInactive: true })]);
  return (
    <>
      <PageHeader title="Coupons" description="Every code is validated on the server at checkout. Saving an existing code updates it." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Codes">
          {coupons.length === 0 ? <p className="text-sm text-ink/60">No coupons yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-[0.64rem] uppercase tracking-[0.12em] text-ink/50"><tr><th className="pb-2">Code</th><th>Discount</th><th>Rules</th><th>Used</th><th>Status</th><th /></tr></thead>
                <tbody className="divide-y divide-forest/10">
                  {coupons.map((c) => (
                    <tr key={c.code}>
                      <td className="py-2.5 font-semibold text-forest">{c.code}<div className="text-xs font-normal text-ink/45">{c.description}</div></td>
                      <td>{c.type === "percent" ? `${c.value}%${c.maxDiscount ? ` (max ${formatPrice(c.maxDiscount)})` : ""}` : formatPrice(c.value)}</td>
                      <td className="text-xs text-ink/60">
                        {c.minOrder ? `Min ${formatPrice(c.minOrder)}. ` : ""}
                        {c.categoryIds.length ? `Categories: ${c.categoryIds.join(", ")}. ` : ""}
                        {c.productSlugs.length ? `Products: ${c.productSlugs.join(", ")}. ` : ""}
                        {c.expiresAt ? `Expires ${new Date(c.expiresAt).toLocaleDateString("en-IN")}.` : ""}
                      </td>
                      <td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                      <td><StatusPill status={c.active ? "approved" : "cancelled"} /></td>
                      <td><CouponToggle code={c.code} active={c.active} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <Panel title="Create or update a code">
          <CouponForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
        </Panel>
      </div>
    </>
  );
}
