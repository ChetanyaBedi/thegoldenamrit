import type { PoolClient } from "pg";
import { isDatabaseConfigured, query, withTransaction } from "@/lib/db";
import type { Order, OrderItem, OrderStatus, PaymentStatus } from "@/types/order";
import type { PaymentRecord } from "@/types/payment";

/**
 * Order persistence.
 * - DATABASE_URL set → PostgreSQL (orders + order_items snapshots + payments).
 * - No database during `next dev` → an in-memory store so test checkout can be tried
 *   locally. It is reported as "dev-memory" and never used in production.
 */

export type OrderStoreKind = "postgres" | "dev-memory";

export function getOrderStoreKind(): OrderStoreKind | null {
  if (isDatabaseConfigured()) return "postgres";
  if (process.env.NODE_ENV !== "production") return "dev-memory";
  return null;
}

export class StoreUnavailableError extends Error {
  constructor() {
    super("Order storage is not configured (DATABASE_URL is missing).");
    this.name = "StoreUnavailableError";
  }
}

const mem = globalThis as unknown as { __tgaDevOrders?: Map<string, Order> };
const devOrders = () => (mem.__tgaDevOrders ??= new Map());

function requireStore(): OrderStoreKind {
  const kind = getOrderStoreKind();
  if (!kind) throw new StoreUnavailableError();
  return kind;
}

interface OrderRow {
  id: string; order_number: string; customer_id: string | null; customer_name: string; customer_email: string;
  customer_phone: string; shipping_address: Order["shippingAddress"]; notes: string | null; subtotal_paise: number;
  discount_paise: number; shipping_paise: number; cod_fee_paise: number; total_paise: number; coupon_code: string | null;
  currency: "INR"; payment_method: Order["paymentMethod"]; payment_status: PaymentStatus; order_status: OrderStatus;
  razorpay_order_id: string | null; razorpay_payment_id: string | null; committed: boolean;
  fulfilment: Partial<Order["fulfilment"]>; created_at: Date; updated_at: Date;
}

interface ItemRow {
  order_id: string; product_id: string | null; product_slug: string; product_name: string; sku: string; variant_id: string;
  variant_label: string; unit_price_paise: number; quantity: number; line_total_paise: number;
}

const toItem = (r: ItemRow): OrderItem => ({
  productId: r.product_id, productSlug: r.product_slug, productName: r.product_name, sku: r.sku, variantId: r.variant_id,
  variantLabel: r.variant_label, unitPricePaise: r.unit_price_paise, quantity: r.quantity, lineTotalPaise: r.line_total_paise,
});

const toOrder = (r: OrderRow, items: OrderItem[]): Order => ({
  id: r.id, orderNumber: r.order_number, customerId: r.customer_id,
  customer: { name: r.customer_name, email: r.customer_email, phone: r.customer_phone },
  shippingAddress: r.shipping_address, notes: r.notes, items, subtotalPaise: r.subtotal_paise, discountPaise: r.discount_paise,
  shippingPaise: r.shipping_paise, codFeePaise: r.cod_fee_paise, totalPaise: r.total_paise, couponCode: r.coupon_code,
  currency: r.currency, paymentMethod: r.payment_method, paymentStatus: r.payment_status, orderStatus: r.order_status,
  razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, committed: r.committed,
  fulfilment: { courier: null, trackingNumber: null, trackingUrl: null, note: null, ...r.fulfilment },
  createdAt: new Date(r.created_at).toISOString(), updatedAt: new Date(r.updated_at).toISOString(),
});

async function itemsFor(ids: string[], client?: PoolClient): Promise<Map<string, OrderItem[]>> {
  const sql = `SELECT * FROM order_items WHERE order_id = ANY($1::uuid[]) ORDER BY id`;
  const rows = client ? (await client.query<ItemRow>(sql, [ids])).rows : await query<ItemRow>(sql, [ids]);
  const map = new Map<string, OrderItem[]>();
  for (const r of rows) map.set(r.order_id, [...(map.get(r.order_id) ?? []), toItem(r)]);
  return map;
}

/** Upserts the customer by email and inserts the order with its item snapshots. */
export async function insertOrder(order: Order): Promise<Order> {
  if (requireStore() === "dev-memory") {
    devOrders().set(order.id, structuredClone(order));
    return order;
  }
  return withTransaction(async (c) => {
    const cust = await c.query<{ id: string }>(
      `INSERT INTO customers (id, email, name, phone) VALUES (gen_random_uuid(), $1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone, updated_at = now()
       RETURNING id`,
      [order.customer.email, order.customer.name, order.customer.phone],
    );
    const customerId = cust.rows[0].id;
    await c.query(
      `INSERT INTO orders (id, order_number, customer_id, customer_name, customer_email, customer_phone, shipping_address, notes,
         subtotal_paise, discount_paise, shipping_paise, cod_fee_paise, total_paise, coupon_code, currency, payment_method,
         payment_status, order_status, razorpay_order_id, razorpay_payment_id, committed, fulfilment, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
      [order.id, order.orderNumber, customerId, order.customer.name, order.customer.email, order.customer.phone,
        JSON.stringify(order.shippingAddress), order.notes, order.subtotalPaise, order.discountPaise, order.shippingPaise,
        order.codFeePaise, order.totalPaise, order.couponCode, order.currency, order.paymentMethod, order.paymentStatus,
        order.orderStatus, order.razorpayOrderId, order.razorpayPaymentId, order.committed, JSON.stringify(order.fulfilment),
        order.createdAt, order.updatedAt],
    );
    for (const i of order.items) {
      await c.query(
        `INSERT INTO order_items (order_id, product_id, product_slug, product_name, sku, variant_id, variant_label,
           unit_price_paise, quantity, line_total_paise) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [order.id, i.productId, i.productSlug, i.productName, i.sku, i.variantId, i.variantLabel, i.unitPricePaise, i.quantity, i.lineTotalPaise],
      );
    }
    return { ...order, customerId };
  });
}

export async function getOrderById(id: string, client?: PoolClient, lock = false): Promise<Order | null> {
  if (requireStore() === "dev-memory") {
    const o = devOrders().get(id);
    return o ? structuredClone(o) : null;
  }
  const sql = `SELECT * FROM orders WHERE id = $1${lock ? " FOR UPDATE" : ""}`;
  const rows = client ? (await client.query<OrderRow>(sql, [id])).rows : await query<OrderRow>(sql, [id]);
  if (!rows[0]) return null;
  const items = await itemsFor([id], client);
  return toOrder(rows[0], items.get(id) ?? []);
}

export async function getOrderIdByRazorpayOrderId(razorpayOrderId: string): Promise<string | null> {
  if (requireStore() === "dev-memory") return null;
  const rows = await query<{ id: string }>(`SELECT id FROM orders WHERE razorpay_order_id = $1`, [razorpayOrderId]);
  return rows[0]?.id ?? null;
}

export interface OrderPatch {
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  committed?: boolean;
  fulfilment?: Order["fulfilment"];
}

export async function updateOrder(id: string, patch: OrderPatch, client?: PoolClient): Promise<Order | null> {
  if (requireStore() === "dev-memory") {
    const existing = devOrders().get(id);
    if (!existing) return null;
    const next = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    devOrders().set(id, next);
    return structuredClone(next);
  }
  const sql = `UPDATE orders SET
      payment_status      = COALESCE($2, payment_status),
      order_status        = COALESCE($3, order_status),
      razorpay_order_id   = COALESCE($4, razorpay_order_id),
      razorpay_payment_id = COALESCE($5, razorpay_payment_id),
      committed           = COALESCE($6, committed),
      fulfilment          = COALESCE($7, fulfilment),
      updated_at          = now()
    WHERE id = $1`;
  const params = [id, patch.paymentStatus ?? null, patch.orderStatus ?? null, patch.razorpayOrderId ?? null,
    patch.razorpayPaymentId ?? null, patch.committed ?? null, patch.fulfilment ? JSON.stringify(patch.fulfilment) : null];
  if (client) await client.query(sql, params);
  else await query(sql, params);
  return getOrderById(id, client);
}

export async function recordPayment(
  p: Omit<PaymentRecord, "id" | "createdAt"> & { raw?: unknown },
  client?: PoolClient,
): Promise<void> {
  if (getOrderStoreKind() !== "postgres") return;
  const sql = `INSERT INTO payments (id, order_id, provider, provider_order_id, provider_payment_id, amount_paise, status, source, raw)
    VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT DO NOTHING`;
  const params = [p.orderId, p.provider, p.providerOrderId, p.providerPaymentId, p.amountPaise, p.status, p.source,
    p.raw === undefined ? null : JSON.stringify(p.raw)];
  if (client) await client.query(sql, params);
  else await query(sql, params);
}

/* ── Admin reads ─────────────────────────────────────────────────────── */

export async function listOrders(opts: { status?: string; q?: string; limit?: number; offset?: number } = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.status) {
    params.push(opts.status);
    where.push(`order_status = $${params.length}`);
  }
  if (opts.q) {
    params.push(`%${opts.q}%`);
    where.push(`(order_number ILIKE $${params.length} OR customer_email ILIKE $${params.length} OR customer_name ILIKE $${params.length} OR customer_phone ILIKE $${params.length})`);
  }
  params.push(opts.limit ?? 50, opts.offset ?? 0);
  const rows = await query<OrderRow>(
    `SELECT * FROM orders ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  const items = await itemsFor(rows.map((r) => r.id));
  return rows.map((r) => toOrder(r, items.get(r.id) ?? []));
}

export async function paymentsForOrder(orderId: string): Promise<PaymentRecord[]> {
  const rows = await query<{
    id: string; order_id: string; provider: PaymentRecord["provider"]; provider_order_id: string | null;
    provider_payment_id: string | null; amount_paise: number; status: PaymentRecord["status"]; source: PaymentRecord["source"]; created_at: Date;
  }>(`SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at`, [orderId]);
  return rows.map((r) => ({
    id: r.id, orderId: r.order_id, provider: r.provider, providerOrderId: r.provider_order_id,
    providerPaymentId: r.provider_payment_id, amountPaise: r.amount_paise, status: r.status, source: r.source,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}
