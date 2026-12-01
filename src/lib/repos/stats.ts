import { LOW_STOCK_THRESHOLD } from "@/config/shipping";
import { query } from "@/lib/db";

/** Dashboard metrics — calculated only from real rows in the database (test orders excluded). */
export async function dashboardStats() {
  const [orders, products, low] = await Promise.all([
    query<{ total: string; revenue_paise: string | null; to_fulfil: string; awaiting_payment: string; today: string }>(`
      SELECT
        count(*) FILTER (WHERE payment_method <> 'test') AS total,
        sum(total_paise) FILTER (WHERE payment_status IN ('paid','cod_collected')) AS revenue_paise,
        count(*) FILTER (WHERE order_status IN ('confirmed','processing') AND payment_method <> 'test') AS to_fulfil,
        count(*) FILTER (WHERE order_status = 'pending_payment') AS awaiting_payment,
        count(*) FILTER (WHERE created_at >= date_trunc('day', now()) AND payment_method <> 'test') AS today
      FROM orders`),
    query<{ total: string; active: string }>(`SELECT count(*) AS total, count(*) FILTER (WHERE active) AS active FROM products`),
    query<{ variant_id: string; sku: string; label: string; stock_quantity: number; product_id: string; product_name: string }>(
      `SELECT v.id AS variant_id, v.sku, v.label, v.stock_quantity, p.id AS product_id, p.name AS product_name
       FROM product_variants v JOIN products p ON p.id = v.product_id
       WHERE v.active AND p.active AND v.track_inventory AND v.stock_quantity <= $1
       ORDER BY v.stock_quantity ASC, p.name LIMIT 25`,
      [LOW_STOCK_THRESHOLD],
    ),
  ]);
  const o = orders[0];
  return {
    totalOrders: Number(o.total),
    revenuePaise: Number(o.revenue_paise ?? 0),
    toFulfil: Number(o.to_fulfil),
    awaitingPayment: Number(o.awaiting_payment),
    ordersToday: Number(o.today),
    totalProducts: Number(products[0].total),
    activeProducts: Number(products[0].active),
    lowStock: low,
  };
}

export async function subscriberCount(): Promise<number> {
  const rows = await query<{ n: string }>(`SELECT count(*) AS n FROM newsletter_subscribers WHERE status = 'subscribed'`);
  return Number(rows[0]?.n ?? 0);
}
