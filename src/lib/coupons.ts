import type { Coupon } from "@/types/payment";

/**
 * Pure coupon evaluation, shared by the server (authoritative) and the checkout UI (display only).
 * The server always re-loads the coupon from the database and re-evaluates it when creating an order.
 */

export interface CouponLine {
  productSlug: string;
  categoryId: string;
  lineTotal: number;
}

export type CouponResult =
  | { ok: true; code: string; discount: number; description: string | null }
  | { ok: false; code: string; reason: string };

export function evaluateCoupon(
  coupon: Coupon | null,
  code: string,
  lines: CouponLine[],
  ctx: { now?: Date; customerUses?: number } = {},
): CouponResult {
  const now = ctx.now ?? new Date();
  const fail = (reason: string): CouponResult => ({ ok: false, code, reason });

  if (!coupon || !coupon.active) return fail("This code isn't valid.");
  if (coupon.startsAt && new Date(coupon.startsAt) > now) return fail("This code isn't active yet.");
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) return fail("This code has expired.");
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return fail("This code has reached its usage limit.");
  if (coupon.perCustomerLimit !== null && (ctx.customerUses ?? 0) >= coupon.perCustomerLimit) {
    return fail("You've already used this code the maximum number of times.");
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  if (coupon.minOrder !== null && subtotal < coupon.minOrder) {
    return fail(`Add items worth ₹${(coupon.minOrder - subtotal).toLocaleString("en-IN")} more to use this code.`);
  }

  const scoped = coupon.categoryIds.length > 0 || coupon.productSlugs.length > 0;
  const eligible = scoped
    ? lines
        .filter((l) => coupon.categoryIds.includes(l.categoryId) || coupon.productSlugs.includes(l.productSlug))
        .reduce((s, l) => s + l.lineTotal, 0)
    : subtotal;
  if (eligible <= 0) return fail("This code doesn't apply to the items in your cart.");

  let discount = coupon.type === "percent" ? (eligible * coupon.value) / 100 : coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount !== null) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(Math.round(discount * 100) / 100, eligible);

  return { ok: true, code: coupon.code, discount, description: coupon.description };
}

export function normaliseCouponCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}
