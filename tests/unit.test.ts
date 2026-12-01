import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { evaluateCoupon, normaliseCouponCode } from "@/lib/coupons";
import { priceCart } from "@/lib/pricing";
import { calculateShipping } from "@/lib/shipping";
import { verifyRazorpaySignature, verifyWebhookSignature } from "@/lib/payments";
import { can, createSessionToken, hashPassword, readSessionToken, verifyPassword, loginThrottled, recordLoginFailure } from "@/lib/auth";
import { cartReducer } from "@/context/CartContext";
import { seedProducts } from "@/data/products";
import { seedCategories } from "@/data/categories";
import { seedRecipes } from "@/data/recipes";
import type { Coupon } from "@/types/payment";

const catalog = { products: seedProducts };
const base: Coupon = { code: "GOLD10", description: null, type: "percent", value: 10, maxDiscount: null, minOrder: null, categoryIds: [], productSlugs: [], startsAt: null, expiresAt: null, usageLimit: null, perCustomerLimit: null, usedCount: 0, active: true };
const lines = [{ productSlug: "a", categoryId: "hing", lineTotal: 300 }, { productSlug: "b", categoryId: "oils", lineTotal: 700 }];

test("seed catalogue integrity: unique slugs/SKUs/variant ids, valid categories, units, bundles, recipe links", () => {
  const slugs = new Set<string>(), skus = new Set<string>(), vids = new Set<string>();
  const cats = new Set(seedCategories.map((c) => c.id));
  for (const p of seedProducts) {
    assert.ok(!slugs.has(p.slug), `dup slug ${p.slug}`); slugs.add(p.slug);
    assert.ok(cats.has(p.categoryId), `bad category ${p.categoryId}`);
    if (p.subcategoryId) assert.ok(seedCategories.find((c) => c.id === p.categoryId)!.subcategories.some((s) => s.id === p.subcategoryId), `bad subcategory ${p.slug}`);
    assert.ok(p.variants.length > 0, `${p.slug} has variants`);
    for (const v of p.variants) {
      assert.ok(!skus.has(v.sku), `dup sku ${v.sku}`); skus.add(v.sku);
      assert.ok(!vids.has(v.id), `dup variant ${v.id}`); vids.add(v.id);
      assert.ok(["g", "kg", "ml", "l", "pcs", "pack"].includes(v.unit));
      assert.ok(v.price > 0);
      if (v.compareAtPrice !== null) assert.ok(v.compareAtPrice > v.price, "compareAt must exceed price");
    }
    for (const b of p.bundleItems) assert.ok(seedProducts.some((x) => x.slug === b.productSlug), `bundle ref ${b.productSlug}`);
    for (const r of [...p.relatedSlugs, ...p.frequentlyBoughtWith]) assert.ok(seedProducts.some((x) => x.slug === r), `rec ref ${r} in ${p.slug}`);
    assert.ok(p.isSample, "seed products are flagged sample");
    assert.equal(p.label.fssaiLicence, null, "no invented FSSAI numbers");
  }
  for (const r of seedRecipes) for (const s of r.products) assert.ok(slugs.has(s), `recipe ${r.slug} links unknown product ${s}`);
  const units = new Set(seedProducts.flatMap((p) => p.variants.map((v) => v.unit)));
  assert.ok(units.has("ml") || units.has("l"), "volume-based variants exist");
  assert.equal(new Set(seedProducts.map((p) => p.categoryId)).size, 6, "all six categories have products");
});

test("coupons: percent, fixed, cap, min order, scope, dates, limits", () => {
  assert.deepEqual(evaluateCoupon(base, "GOLD10", lines), { ok: true, code: "GOLD10", discount: 100, description: null });
  assert.equal((evaluateCoupon({ ...base, maxDiscount: 50 }, "X", lines) as { discount: number }).discount, 50);
  assert.equal((evaluateCoupon({ ...base, type: "fixed", value: 150 }, "X", lines) as { discount: number }).discount, 150);
  assert.equal(evaluateCoupon({ ...base, minOrder: 2000 }, "X", lines).ok, false);
  assert.equal((evaluateCoupon({ ...base, categoryIds: ["oils"] }, "X", lines) as { discount: number }).discount, 70);
  assert.equal(evaluateCoupon({ ...base, categoryIds: ["combos"] }, "X", lines).ok, false);
  assert.equal(evaluateCoupon({ ...base, expiresAt: "2020-01-01T00:00:00Z" }, "X", lines).ok, false);
  assert.equal(evaluateCoupon({ ...base, startsAt: "2999-01-01T00:00:00Z" }, "X", lines).ok, false);
  assert.equal(evaluateCoupon({ ...base, usageLimit: 5, usedCount: 5 }, "X", lines).ok, false);
  assert.equal(evaluateCoupon({ ...base, perCustomerLimit: 1 }, "X", lines, { customerUses: 1 }).ok, false);
  assert.equal(evaluateCoupon({ ...base, active: false }, "X", lines).ok, false);
  assert.equal(evaluateCoupon(null, "X", lines).ok, false);
  assert.equal((evaluateCoupon({ ...base, type: "fixed", value: 5000 }, "X", lines) as { discount: number }).discount, 1000, "never exceeds eligible");
  assert.equal(normaliseCouponCode("  gold 10 "), "GOLD10");
});

test("pricing: totals, unknown/out-of-stock lines, stock cap, coupon, shipping, COD fee", () => {
  const inStock = seedProducts.flatMap((p) => p.variants.filter((v) => v.active && (!v.trackInventory || v.stockQuantity > 3)).map((v) => ({ p, v })));
  const [a, b] = inStock;
  const cart = priceCart([
    { productSlug: a.p.slug, variantId: a.v.id, quantity: 2 },
    { productSlug: b.p.slug, variantId: b.v.id, quantity: 1 },
    { productSlug: "ghost", variantId: "x", quantity: 1 },
  ], catalog);
  assert.equal(cart.lines.length, 2);
  assert.equal(cart.unavailable.length, 1);
  assert.equal(cart.subtotal, a.v.price * 2 + b.v.price);
  assert.equal(cart.shipping, calculateShipping(cart.subtotal));
  assert.equal(cart.total, cart.subtotal + cart.shipping);
  const tracked = inStock.find(({ v }) => v.trackInventory)!;
  const capped = priceCart([{ productSlug: tracked.p.slug, variantId: tracked.v.id, quantity: 20 }], catalog);
  assert.ok(capped.lines[0].quantity <= Math.min(20, tracked.v.stockQuantity));
  const withCoupon = priceCart([{ productSlug: a.p.slug, variantId: a.v.id, quantity: 2 }], catalog, { coupon: { ok: true, code: "C", discount: 30, description: null } });
  assert.equal(withCoupon.discount, 30);
  assert.equal(withCoupon.total, withCoupon.subtotal - 30 + withCoupon.shipping + withCoupon.codFee);
  const cod = priceCart([{ productSlug: a.p.slug, variantId: a.v.id, quantity: 1 }], catalog, { paymentMethod: "cod" });
  const prepaid = priceCart([{ productSlug: a.p.slug, variantId: a.v.id, quantity: 1 }], catalog, { paymentMethod: "razorpay" });
  assert.ok(cod.codFee > 0 && prepaid.codFee === 0, "COD fee only for COD");
  assert.equal(calculateShipping(0), 0);
});

test("Razorpay checkout + webhook signatures", () => {
  const sig = crypto.createHmac("sha256", "s3cret").update("order_1|pay_1").digest("hex");
  assert.ok(verifyRazorpaySignature({ razorpayOrderId: "order_1", razorpayPaymentId: "pay_1", signature: sig, secret: "s3cret" }));
  assert.ok(!verifyRazorpaySignature({ razorpayOrderId: "order_1", razorpayPaymentId: "pay_2", signature: sig, secret: "s3cret" }));
  const body = JSON.stringify({ event: "payment.captured" });
  const wsig = crypto.createHmac("sha256", "whsec").update(body).digest("hex");
  assert.ok(verifyWebhookSignature(body, wsig, "whsec"));
  assert.ok(!verifyWebhookSignature(body + " ", wsig, "whsec"));
  assert.ok(!verifyWebhookSignature(body, null, "whsec"));
});

test("auth: password hashing, signed sessions, expiry, tamper, roles, throttle", () => {
  process.env.AUTH_SECRET = "x".repeat(40);
  const h = hashPassword("correct horse battery");
  assert.ok(verifyPassword("correct horse battery", h));
  assert.ok(!verifyPassword("wrong password!!", h));
  const t = createSessionToken("user-1");
  assert.equal(readSessionToken(t)?.uid, "user-1");
  assert.equal(readSessionToken(t.slice(0, -2) + "xx"), null, "tampered signature rejected");
  assert.equal(readSessionToken(t, Date.now() + 1000 * 60 * 60 * 24 * 60), null, "expired token rejected");
  assert.ok(can("owner", "manageCatalog") && can("manager", "manageCatalog") && !can("staff", "manageCatalog"));
  const key = "ip-test";
  for (let i = 0; i < 10; i++) recordLoginFailure(key);
  assert.ok(loginThrottled(key));
});

test("cart reducer keeps selected variants separate and merges on variant change", () => {
  let s = cartReducer([], { type: "add", productSlug: "p", variantId: "a", quantity: 1 } as never);
  s = cartReducer(s, { type: "add", productSlug: "p", variantId: "b", quantity: 2 } as never);
  assert.equal(s.length, 2);
  s = cartReducer(s, { type: "changeVariant", productSlug: "p", fromVariantId: "a", toVariantId: "b" } as never);
  assert.deepEqual(s.map((l) => [l.variantId, l.quantity]), [["b", 3]]);
});
