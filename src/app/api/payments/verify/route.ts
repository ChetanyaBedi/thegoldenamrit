import { revalidateTag } from "next/cache";
import { jsonError, readJson } from "@/lib/api";
import { CATALOG_TAG } from "@/lib/catalog";
import { commitOrder } from "@/lib/inventory";
import { toConfirmation } from "@/lib/orders";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/payments";
import { getOrderById, StoreUnavailableError } from "@/lib/repos/orders";
import { SALES_TAG } from "@/lib/storefront";
import { verifyPaymentSchema } from "@/lib/validations";

/**
 * POST /api/payments/verify
 * Only a valid signature for this order's own Razorpay order marks it paid. The order is
 * then committed once (stock deducted, coupon redeemed) — the webhook may do the same safely.
 */
export async function POST(request: Request) {
  if (!isRazorpayConfigured()) return jsonError(503, "Online payments are not configured for this store yet.");
  const parsed = verifyPaymentSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, "Invalid payment verification request.");
  const body = parsed.data;

  try {
    const order = await getOrderById(body.orderId);
    if (!order) return jsonError(404, "Order not found.");
    if (order.paymentStatus === "paid") return Response.json({ verified: true, confirmation: toConfirmation(order) });
    if (!order.razorpayOrderId || order.razorpayOrderId !== body.razorpay_order_id) return jsonError(400, "Payment does not match this order.");

    const valid = verifyRazorpaySignature({ razorpayOrderId: order.razorpayOrderId, razorpayPaymentId: body.razorpay_payment_id, signature: body.razorpay_signature });
    // An invalid signature proves nothing about the real payment, so the order is left untouched.
    if (!valid) return jsonError(400, "Payment verification failed. If money was deducted, please contact us with your order number.");

    const updated = await commitOrder(
      order.id,
      { paymentStatus: "paid", orderStatus: "confirmed", razorpayPaymentId: body.razorpay_payment_id },
      { orderId: order.id, provider: "razorpay", providerOrderId: order.razorpayOrderId, providerPaymentId: body.razorpay_payment_id, amountPaise: order.totalPaise, status: "captured", source: "checkout" },
    );
    revalidateTag(CATALOG_TAG, "max");
    revalidateTag(SALES_TAG, "max");
    return Response.json({ verified: true, confirmation: toConfirmation(updated ?? order) });
  } catch (err) {
    if (err instanceof StoreUnavailableError) return jsonError(503, err.message);
    console.error("[payments/verify]", err);
    return jsonError(500, "We couldn't verify the payment. Please contact us with your order number.");
  }
}
