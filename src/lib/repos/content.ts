import crypto from "node:crypto";
import { isDatabaseConfigured, query } from "@/lib/db";
import type { Review } from "@/types/payment";

/* ── Site settings (announcement, contact, social) ───────────────────── */

export async function readSetting<T>(key: string): Promise<T | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await query<{ value: T }>(`SELECT value FROM site_settings WHERE key = $1`, [key]);
  return rows[0]?.value ?? null;
}

export async function writeSetting(key: string, value: unknown): Promise<void> {
  await query(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
}

/* ── Newsletter ──────────────────────────────────────────────────────── */

/** Returns false if the address was already subscribed. */
export async function addSubscriber(email: string, source = "website"): Promise<boolean> {
  const rows = await query<{ inserted: boolean }>(
    `INSERT INTO newsletter_subscribers (email, source) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET status = 'subscribed'
     RETURNING (xmax = 0) AS inserted`,
    [email.toLowerCase(), source],
  );
  return Boolean(rows[0]?.inserted);
}

export async function listSubscribers(limit = 500) {
  return query<{ email: string; source: string; status: string; created_at: Date }>(
    `SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
}

/* ── Reviews ─────────────────────────────────────────────────────────── */

interface ReviewRow {
  id: string; product_slug: string; customer_name: string; rating: number; title: string | null; body: string;
  status: Review["status"]; verified_purchase: boolean; created_at: Date;
}
const toReview = (r: ReviewRow): Review => ({
  id: r.id, productSlug: r.product_slug, customerName: r.customer_name, rating: r.rating, title: r.title, body: r.body,
  status: r.status, verifiedPurchase: r.verified_purchase, createdAt: new Date(r.created_at).toISOString(),
});

export async function approvedReviews(productSlug: string): Promise<Review[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await query<ReviewRow>(
    `SELECT * FROM reviews WHERE product_slug = $1 AND status = 'approved' ORDER BY created_at DESC LIMIT 50`,
    [productSlug],
  );
  return rows.map(toReview);
}

/**
 * Finds a real order (by order number + email) that contains the product, so only
 * verified buyers can review. Returns the order id or null.
 */
export async function findPurchase(orderNumber: string, email: string, productSlug: string): Promise<string | null> {
  const rows = await query<{ id: string }>(
    `SELECT o.id FROM orders o JOIN order_items i ON i.order_id = o.id
     WHERE o.order_number = $1 AND lower(o.customer_email) = lower($2) AND i.product_slug = $3
       AND o.payment_method <> 'test' AND o.order_status <> 'cancelled' LIMIT 1`,
    [orderNumber.trim().toUpperCase(), email.trim(), productSlug],
  );
  return rows[0]?.id ?? null;
}

export async function insertReview(r: { productSlug: string; orderId: string; customerName: string; rating: number; title: string | null; body: string }): Promise<boolean> {
  const rows = await query(
    `INSERT INTO reviews (id, product_slug, order_id, customer_name, rating, title, body, verified_purchase)
     VALUES ($1,$2,$3,$4,$5,$6,$7, TRUE) ON CONFLICT (product_slug, order_id) DO NOTHING RETURNING id`,
    [crypto.randomUUID(), r.productSlug, r.orderId, r.customerName, r.rating, r.title, r.body],
  );
  return rows.length > 0;
}

export async function listReviews(status?: Review["status"]): Promise<Review[]> {
  const rows = status
    ? await query<ReviewRow>(`SELECT * FROM reviews WHERE status = $1 ORDER BY created_at DESC LIMIT 200`, [status])
    : await query<ReviewRow>(`SELECT * FROM reviews ORDER BY created_at DESC LIMIT 200`);
  return rows.map(toReview);
}

export async function setReviewStatus(id: string, status: Review["status"]): Promise<void> {
  await query(`UPDATE reviews SET status = $2 WHERE id = $1`, [id, status]);
}

/* ── Media (images stored in Postgres so uploads work on serverless hosts) ── */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function saveMedia(file: { name: string; type: string; bytes: Buffer }): Promise<string> {
  const id = crypto.randomUUID();
  await query(`INSERT INTO media (id, filename, mime_type, size_bytes, data) VALUES ($1,$2,$3,$4,$5)`, [
    id, file.name.slice(0, 200), file.type, file.bytes.length, file.bytes,
  ]);
  return id;
}

export async function getMedia(id: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await query<{ mime_type: string; data: Buffer }>(`SELECT mime_type, data FROM media WHERE id = $1`, [id]);
  return rows[0] ? { mime: rows[0].mime_type, data: rows[0].data } : null;
}

/* ── Best sellers from real sales (empty until genuine paid orders exist) ── */

export async function bestSellerSlugs(limit = 12): Promise<string[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await query<{ product_slug: string }>(
    `SELECT i.product_slug FROM order_items i JOIN orders o ON o.id = i.order_id
     WHERE o.payment_status IN ('paid','cod_collected') OR (o.payment_method = 'cod' AND o.order_status IN ('shipped','delivered'))
     GROUP BY i.product_slug ORDER BY sum(i.quantity) DESC LIMIT $1`,
    [limit],
  );
  return rows.map((r) => r.product_slug);
}
