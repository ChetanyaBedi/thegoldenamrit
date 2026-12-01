import Link from "next/link";
import { Notice, PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/repos/orders";
import { dashboardStats } from "@/lib/repos/stats";
import { formatPaise } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requireAdmin();
  const { denied } = await searchParams;
  const [stats, recent] = await Promise.all([dashboardStats(), listOrders({ limit: 8 })]);
  const cards = [
    { label: "Total orders", value: stats.totalOrders.toLocaleString("en-IN"), note: `${stats.ordersToday} today` },
    { label: "Revenue (paid & COD collected)", value: formatPaise(stats.revenuePaise), note: "Excludes test and unpaid orders" },
    { label: "Orders to fulfil", value: String(stats.toFulfil), note: `${stats.awaitingPayment} awaiting payment` },
    { label: "Products", value: String(stats.totalProducts), note: `${stats.activeProducts} live` },
  ];
  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="All figures are calculated from your database. Test orders are excluded." />
      {denied && <div className="mb-6"><Notice tone="error">Your role doesn&apos;t have access to that section.</Notice></div>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <li key={c.label} className="border border-forest/10 bg-ivory p-5">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-ink/55">{c.label}</p>
            <p className="mt-2 font-display text-4xl text-forest">{c.value}</p>
            <p className="mt-1 text-xs text-ink/50">{c.note}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent orders" actions={<Link href="/admin/orders" className="text-sm text-gold-deep hover:text-forest">All orders →</Link>}>
          {recent.length === 0 ? (
            <p className="text-sm text-ink/60">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[0.66rem] uppercase tracking-[0.12em] text-ink/50">
                  <tr><th className="py-2 pr-3">Order</th><th className="pr-3">Customer</th><th className="pr-3">Total</th><th className="pr-3">Payment</th><th>Status</th></tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {recent.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-forest hover:underline">{o.orderNumber}</Link></td>
                      <td className="pr-3">{o.customer.name}</td>
                      <td className="pr-3 tabular-nums">{formatPaise(o.totalPaise)}</td>
                      <td className="pr-3"><StatusPill status={o.paymentStatus} /></td>
                      <td><StatusPill status={o.orderStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <Panel title="Low stock" actions={<span className="text-xs text-ink/50">≤ threshold in config/shipping.ts</span>}>
          {stats.lowStock.length === 0 ? (
            <p className="text-sm text-ink/60">All tracked variants are above the low-stock threshold.</p>
          ) : (
            <ul className="divide-y divide-forest/10 text-sm">
              {stats.lowStock.map((v) => (
                <li key={v.variant_id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/admin/products/${encodeURIComponent(v.product_id)}`} className="text-forest hover:underline">
                    {v.product_name} · {v.label}
                  </Link>
                  <span className={v.stock_quantity <= 0 ? "font-semibold text-brown" : "text-ink/70"}>{v.stock_quantity}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
