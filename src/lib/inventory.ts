import { withTransaction } from "@/lib/db";
import { redeemCoupon } from "@/lib/repos/coupons";
import { getOrderById, getOrderStoreKind, recordPayment, updateOrder } from "@/lib/repos/orders";
import type { OrderPatch } from "@/lib/repos/orders";
import type { Order } from "@/types/order";

/**
 * Finalise an order exactly once: deduct stock for each snapshot line, record the
 * coupon redemption and apply the status change. Safe to call repeatedly (e.g. from
 * both the checkout callback and the Razorpay webhook) thanks to the row lock and
 * the `committed` flag.
 */
export async function commitOrder(orderId: string, patch: OrderPatch, payment?: Parameters<typeof recordPayment>[0]): Promise<Order | null> {
  if (getOrderStoreKind() !== "postgres") {
    return updateOrder(orderId, { ...patch, committed: true });
  }
  return withTransaction(async (c) => {
    const order = await getOrderById(orderId, c, true);
    if (!order) return null;
    if (payment) await recordPayment(payment, c);
    if (order.committed) {
      return updateOrder(orderId, patch, c);
    }
    for (const item of order.items) {
      const res = await c.query(
        `UPDATE product_variants SET stock_quantity = stock_quantity - $2 WHERE id = $1 AND track_inventory`,
        [item.variantId, item.quantity],
      );
      if (res.rowCount) {
        await c.query(`INSERT INTO inventory_movements (variant_id, change, reason, order_id) VALUES ($1, $2, 'order', $3)`, [
          item.variantId, -item.quantity, order.id,
        ]);
      }
    }
    if (order.couponCode && order.discountPaise > 0) {
      const ok = await redeemCoupon(c, { code: order.couponCode, orderId: order.id, email: order.customer.email, discountPaise: order.discountPaise });
      if (!ok) console.warn(`[inventory] coupon ${order.couponCode} limit reached while committing ${order.orderNumber}; discount honoured.`);
    }
    return updateOrder(orderId, { ...patch, committed: true }, c);
  });
}

/** Return stock when a committed order is cancelled from the admin panel. */
export async function restockOrder(orderId: string): Promise<void> {
  if (getOrderStoreKind() !== "postgres") return;
  await withTransaction(async (c) => {
    const order = await getOrderById(orderId, c, true);
    if (!order || !order.committed) return;
    for (const item of order.items) {
      const res = await c.query(
        `UPDATE product_variants SET stock_quantity = stock_quantity + $2 WHERE id = $1 AND track_inventory`,
        [item.variantId, item.quantity],
      );
      if (res.rowCount) {
        await c.query(`INSERT INTO inventory_movements (variant_id, change, reason, order_id) VALUES ($1, $2, 'cancellation', $3)`, [
          item.variantId, item.quantity, order.id,
        ]);
      }
    }
    await c.query(`UPDATE orders SET committed = FALSE, updated_at = now() WHERE id = $1`, [orderId]);
  });
}
