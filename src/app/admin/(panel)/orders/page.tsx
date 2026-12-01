import Link from "next/link";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/repos/orders";
import { ORDER_STATUSES } from "@/types/order";
import { formatPaise } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin("manageOrders");
  const sp = await searchParams;
  const status = typeof sp.status === "string" && (ORDER_STATUSES as string[]).includes(sp.status) ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const orders = await listOrders({ status, q, limit: 50, offset: (page - 1) * 50 });

  return (
    <>
      <PageHeader title="Orders" description="Newest first. Click an order to update its status and fulfilment details." />
      <form className="mb-5 flex flex-wrap gap-3" role="search">
        <input name="q" defaultValue={q} placeholder="Order no., name, email or phone" aria-label="Search orders" className="h-10 w-72 border border-forest/20 bg-white px-3 text-sm" />
        <select name="status" defaultValue={status ?? ""} aria-label="Filter by status" className="h-10 border border-forest/20 bg-white px-3 text-sm">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
        <button type="submit" className="h-10 bg-forest px-4 text-xs font-semibold uppercase tracking-[0.12em] text-ivory">Filter</button>
      </form>
      <div className="overflow-x-auto border border-forest/10 bg-ivory">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-forest/10 text-[0.64rem] uppercase tracking-[0.12em] text-ink/50">
            <tr><th className="px-4 py-3">Order</th><th className="px-3">Date</th><th className="px-3">Customer</th><th className="px-3">Items</th><th className="px-3">Total</th><th className="px-3">Payment</th><th className="px-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-forest/10">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gold/5">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-forest hover:underline">{o.orderNumber}</Link><div className="text-xs text-ink/45">{o.paymentMethod}</div></td>
                <td className="px-3 text-xs">{new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                <td className="px-3">{o.customer.name}<div className="text-xs text-ink/45">{o.customer.email}</div></td>
                <td className="px-3">{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                <td className="px-3 tabular-nums">{formatPaise(o.totalPaise)}</td>
                <td className="px-3"><StatusPill status={o.paymentStatus} /></td>
                <td className="px-3"><StatusPill status={o.orderStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-6 text-sm text-ink/60">No orders found.</p>}
      </div>
      <div className="mt-4 flex gap-4 text-sm">
        {page > 1 && <Link href={{ query: { ...sp, page: page - 1 } }} className="text-gold-deep">← Newer</Link>}
        {orders.length === 50 && <Link href={{ query: { ...sp, page: page + 1 } }} className="text-gold-deep">Older →</Link>}
      </div>
    </>
  );
}
