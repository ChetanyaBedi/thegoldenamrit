import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderUpdateForm } from "@/components/admin/OrderUpdateForm";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getOrderById, paymentsForOrder } from "@/lib/repos/orders";
import { formatPaise } from "@/lib/utils";

export const metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin("manageOrders");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const order = await getOrderById(id);
  if (!order) notFound();
  const payments = await paymentsForOrder(order.id);

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-gold-deep">← All orders</Link>
      <PageHeader
        title={order.orderNumber}
        description={`Placed ${new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })} · ${order.paymentMethod.toUpperCase()}`}
        actions={<><StatusPill status={order.paymentStatus} /><StatusPill status={order.orderStatus} /></>}
      />
      {order.paymentMethod === "test" && <p className="mb-6 border-2 border-dashed border-brown/40 p-3 text-sm text-brown">TEST ORDER: no payment was taken. Do not ship.</p>}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Items (as purchased)">
            <table className="w-full text-left text-sm">
              <thead className="text-[0.64rem] uppercase tracking-[0.12em] text-ink/50"><tr><th className="pb-2">Product</th><th>SKU</th><th>Qty</th><th className="text-right">Line total</th></tr></thead>
              <tbody className="divide-y divide-forest/10">
                {order.items.map((i) => (
                  <tr key={`${i.variantId}-${i.sku}`}>
                    <td className="py-2.5">{i.productName}<div className="text-xs text-ink/45">{i.variantLabel} @ {formatPaise(i.unitPricePaise)}</div></td>
                    <td className="text-xs">{i.sku}</td>
                    <td>{i.quantity}</td>
                    <td className="text-right tabular-nums">{formatPaise(i.lineTotalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-forest/10 pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPaise(order.subtotalPaise)}</dd></div>
              {order.discountPaise > 0 && <div className="flex justify-between"><dt>Discount ({order.couponCode})</dt><dd>−{formatPaise(order.discountPaise)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPaise(order.shippingPaise)}</dd></div>
              {order.codFeePaise > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{formatPaise(order.codFeePaise)}</dd></div>}
              <div className="flex justify-between font-semibold text-forest"><dt>Total</dt><dd>{formatPaise(order.totalPaise)}</dd></div>
            </dl>
          </Panel>
          <Panel title="Payments">
            {payments.length === 0 ? <p className="text-sm text-ink/60">No payment records.</p> : (
              <ul className="divide-y divide-forest/10 text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>{p.provider} · {p.providerPaymentId ?? p.providerOrderId ?? "—"} <span className="text-xs text-ink/45">({p.source})</span></span>
                    <span className="flex items-center gap-3"><span className="tabular-nums">{formatPaise(p.amountPaise)}</span><StatusPill status={p.status} /></span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-ink/45">Refunds are issued from your Razorpay dashboard.</p>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Customer">
            <p className="font-semibold text-forest">{order.customer.name}</p>
            <p className="text-sm"><a href={`mailto:${order.customer.email}`} className="underline">{order.customer.email}</a></p>
            <p className="text-sm"><a href={`tel:+91${order.customer.phone}`} className="underline">+91 {order.customer.phone}</a></p>
            <p className="mt-3 whitespace-pre-line text-sm text-ink/75">{order.shippingAddress.address}{"\n"}{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
            {order.notes && <p className="mt-3 border-l-2 border-gold pl-3 text-sm italic text-ink/70">“{order.notes}”</p>}
          </Panel>
          <Panel title="Fulfilment">
            <OrderUpdateForm order={order} />
          </Panel>
        </div>
      </div>
    </>
  );
}
