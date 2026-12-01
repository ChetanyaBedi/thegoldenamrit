import crypto from "node:crypto";
import { shippingConfig } from "@/config/shipping";
import { findCategory } from "@/lib/catalog-utils";
import { evaluateCoupon, normaliseCouponCode, type CouponResult } from "@/lib/coupons";
import { toPaise } from "@/lib/db";
import { priceCart, type PricedCart } from "@/lib/pricing";
import { customerRedemptions, getCoupon } from "@/lib/repos/coupons";
import { normalisePhone, type CheckoutRequest } from "@/lib/validations";
import type { Catalog } from "@/types/product";
import type { Order, OrderConfirmation } from "@/types/order";

export class CheckoutError extends Error {
  constructor(message: string, public readonly status = 409, public readonly details?: unknown) {
    super(message);
    this.name = "CheckoutError";
  }
}

function orderNumber(): string {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `TGA-${date}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Validate a coupon against the cart on the server. */
export async function resolveCoupon(code: string | null | undefined, cart: PricedCart, catalog: Catalog, email?: string): Promise<CouponResult | null> {
  if (!code) return null;
  const normalised = normaliseCouponCode(code);
  const coupon = await getCoupon(normalised);
  const uses = email ? await customerRedemptions(normalised, email) : 0;
  return evaluateCoupon(
    coupon,
    normalised,
    cart.lines.map((l) => ({
      productSlug: l.productSlug,
      categoryId: findCategory(catalog, l.product.categoryId)?.id ?? l.product.categoryId,
      lineTotal: l.lineTotal,
    })),
    { customerUses: uses },
  );
}

/**
 * Build an order from a validated checkout request. Everything is re-priced from
 * a fresh catalogue read, the coupon is re-validated, and items are snapshotted.
 */
export async function buildOrder(request: CheckoutRequest, catalog: Catalog): Promise<Order> {
  const method = request.paymentMethod;
  const base = priceCart(request.items, catalog);
  if (base.unavailable.length > 0) throw new CheckoutError("Some items in your cart are no longer available.", 409, base.unavailable);
  if (base.limited.length > 0) {
    throw new CheckoutError("Some items don't have enough stock for the quantity requested.", 409, base.limited);
  }
  if (base.lines.length === 0) throw new CheckoutError("Your cart is empty.", 400);

  const coupon = await resolveCoupon(request.couponCode, base, catalog, request.customer.email);
  if (coupon && !coupon.ok) throw new CheckoutError(coupon.reason, 422, { couponCode: [coupon.reason] });

  const cart = priceCart(request.items, catalog, { coupon, paymentMethod: method });
  if (method === "cod" && cart.total > shippingConfig.codMaxOrder) {
    throw new CheckoutError(`Cash on Delivery is available for orders up to ₹${shippingConfig.codMaxOrder}.`, 422);
  }

  const c = request.customer;
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    orderNumber: orderNumber(),
    customerId: null,
    customer: { name: c.name, email: c.email.toLowerCase(), phone: normalisePhone(c.phone) },
    shippingAddress: { address: c.address, city: c.city, state: c.state, pincode: c.pincode },
    notes: c.notes ? c.notes : null,
    items: cart.lines.map((l) => ({
      productId: l.product.id,
      productSlug: l.productSlug,
      productName: l.product.name,
      sku: l.variant.sku,
      variantId: l.variantId,
      variantLabel: l.variant.label,
      unitPricePaise: toPaise(l.unitPrice),
      quantity: l.quantity,
      lineTotalPaise: toPaise(l.lineTotal),
    })),
    subtotalPaise: toPaise(cart.subtotal),
    discountPaise: toPaise(cart.discount),
    shippingPaise: toPaise(cart.shipping),
    codFeePaise: toPaise(cart.codFee),
    totalPaise: toPaise(cart.total),
    couponCode: coupon?.ok ? coupon.code : null,
    currency: "INR",
    paymentMethod: method,
    paymentStatus: method === "test" ? "test_no_payment" : method === "cod" ? "cod_pending" : "created",
    orderStatus: method === "test" ? "test" : method === "cod" ? "confirmed" : "pending_payment",
    razorpayOrderId: null,
    razorpayPaymentId: null,
    committed: false,
    fulfilment: { courier: null, trackingNumber: null, trackingUrl: null, note: null },
    createdAt: now,
    updatedAt: now,
  };
}

export function toConfirmation(order: Order): OrderConfirmation {
  return {
    orderNumber: order.orderNumber,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    subtotalPaise: order.subtotalPaise,
    discountPaise: order.discountPaise,
    shippingPaise: order.shippingPaise,
    codFeePaise: order.codFeePaise,
    totalPaise: order.totalPaise,
    items: order.items.map((i) => ({ productName: i.productName, variantLabel: i.variantLabel, quantity: i.quantity, lineTotalPaise: i.lineTotalPaise })),
    createdAt: order.createdAt,
  };
}
