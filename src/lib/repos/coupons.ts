import type { PoolClient } from "pg";
import { isDatabaseConfigured, query, toPaise, toRupees } from "@/lib/db";
import type { Coupon } from "@/types/payment";

interface CouponRow {
  code: string; description: string | null; type: Coupon["type"]; value: string; max_discount_paise: number | null;
  min_order_paise: number | null; category_ids: string[]; product_slugs: string[]; starts_at: Date | null;
  expires_at: Date | null; usage_limit: number | null; per_customer_limit: number | null; used_count: number; active: boolean;
}

const toCoupon = (r: CouponRow): Coupon => ({
  code: r.code, description: r.description, type: r.type, value: Number(r.value),
  maxDiscount: r.max_discount_paise === null ? null : toRupees(r.max_discount_paise),
  minOrder: r.min_order_paise === null ? null : toRupees(r.min_order_paise),
  categoryIds: r.category_ids, productSlugs: r.product_slugs,
  startsAt: r.starts_at ? new Date(r.starts_at).toISOString() : null,
  expiresAt: r.expires_at ? new Date(r.expires_at).toISOString() : null,
  usageLimit: r.usage_limit, perCustomerLimit: r.per_customer_limit, usedCount: r.used_count, active: r.active,
});

/** Coupons live in the database only; without one, every code is reported as invalid. */
export async function getCoupon(code: string): Promise<Coupon | null> {
  if (!isDatabaseConfigured()) return null;
  const rows = await query<CouponRow>(`SELECT * FROM coupons WHERE code = $1`, [code]);
  return rows[0] ? toCoupon(rows[0]) : null;
}

export async function customerRedemptions(code: string, email: string): Promise<number> {
  if (!isDatabaseConfigured() || !email) return 0;
  const rows = await query<{ n: string }>(
    `SELECT count(*) AS n FROM coupon_redemptions WHERE coupon_code = $1 AND customer_email = $2`,
    [code, email.toLowerCase()],
  );
  return Number(rows[0]?.n ?? 0);
}

/** Records a redemption atomically, refusing if the global usage limit has been reached meanwhile. */
export async function redeemCoupon(
  client: PoolClient,
  r: { code: string; orderId: string; email: string; discountPaise: number },
): Promise<boolean> {
  const upd = await client.query(
    `UPDATE coupons SET used_count = used_count + 1 WHERE code = $1 AND (usage_limit IS NULL OR used_count < usage_limit)`,
    [r.code],
  );
  if (upd.rowCount === 0) return false;
  await client.query(
    `INSERT INTO coupon_redemptions (coupon_code, order_id, customer_email, discount_paise) VALUES ($1,$2,$3,$4)
     ON CONFLICT (order_id) DO NOTHING`,
    [r.code, r.orderId, r.email.toLowerCase(), r.discountPaise],
  );
  return true;
}

export async function listCoupons(): Promise<Coupon[]> {
  return (await query<CouponRow>(`SELECT * FROM coupons ORDER BY created_at DESC`)).map(toCoupon);
}

export async function saveCoupon(c: Coupon): Promise<void> {
  await query(
    `INSERT INTO coupons (code, description, type, value, max_discount_paise, min_order_paise, category_ids, product_slugs,
       starts_at, expires_at, usage_limit, per_customer_limit, active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     ON CONFLICT (code) DO UPDATE SET description=$2, type=$3, value=$4, max_discount_paise=$5, min_order_paise=$6,
       category_ids=$7, product_slugs=$8, starts_at=$9, expires_at=$10, usage_limit=$11, per_customer_limit=$12, active=$13`,
    [c.code, c.description, c.type, c.value, c.maxDiscount === null ? null : toPaise(c.maxDiscount),
      c.minOrder === null ? null : toPaise(c.minOrder), JSON.stringify(c.categoryIds), JSON.stringify(c.productSlugs),
      c.startsAt, c.expiresAt, c.usageLimit, c.perCustomerLimit, c.active],
  );
}

export async function setCouponActive(code: string, active: boolean): Promise<void> {
  await query(`UPDATE coupons SET active = $2 WHERE code = $1`, [code, active]);
}
