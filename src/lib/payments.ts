import crypto from "node:crypto";
import { getOrderStoreKind } from "@/lib/repos/orders";
import type { PaymentMethod } from "@/types/order";

/**
 * Razorpay & payment-method configuration (server only). Secrets never leave the
 * server; only RAZORPAY_KEY_ID (a public identifier) is returned to the browser.
 */

const RAZORPAY_API = "https://api.razorpay.com/v1";

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

/**
 * Payment methods the checkout may offer right now:
 * - razorpay: keys present and a PostgreSQL order store.
 * - cod:      ENABLE_COD=true and an order store.
 * - test:     no Razorpay keys, and `next dev` or ENABLE_TEST_CHECKOUT=true. No money moves.
 */
export function availablePaymentMethods(): PaymentMethod[] {
  const store = getOrderStoreKind();
  if (!store) return [];
  const methods: PaymentMethod[] = [];
  if (isRazorpayConfigured() && store === "postgres") methods.push("razorpay");
  if (process.env.ENABLE_COD === "true") methods.push("cod");
  const testAllowed = process.env.NODE_ENV === "development" || process.env.ENABLE_TEST_CHECKOUT === "true";
  if (!isRazorpayConfigured() && testAllowed) methods.push("test");
  return methods;
}

export function getPublicKeyId(): string {
  const id = process.env.RAZORPAY_KEY_ID;
  if (!id) throw new Error("RAZORPAY_KEY_ID is not configured");
  return id;
}

function authHeader(): string {
  return `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export async function createRazorpayOrder(input: { amountPaise: number; receipt: string; notes?: Record<string, string> }): Promise<RazorpayOrder> {
  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader() },
    body: JSON.stringify({ amount: input.amountPaise, currency: "INR", receipt: input.receipt, notes: input.notes }),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Razorpay order creation failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (await res.json()) as RazorpayOrder;
}

function safeEqualHex(expectedHex: string, givenHex: string): boolean {
  const a = Buffer.from(expectedHex, "hex");
  const b = Buffer.from(givenHex, "hex");
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyRazorpaySignature(input: { razorpayOrderId: string; razorpayPaymentId: string; signature: string; secret?: string }): boolean {
  const secret = input.secret ?? process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`).digest("hex");
  return safeEqualHex(expected, input.signature);
}

/** Webhook signature: HMAC_SHA256(raw request body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string | null, secret = process.env.RAZORPAY_WEBHOOK_SECRET): boolean {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
