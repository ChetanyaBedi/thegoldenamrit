import { fieldErrors, jsonError, readJson } from "@/lib/api";
import { siteConfig } from "@/config/site";
import { loadCatalog } from "@/lib/catalog";
import { buildOrder, CheckoutError } from "@/lib/orders";
import { availablePaymentMethods, createRazorpayOrder, getPublicKeyId } from "@/lib/payments";
import { insertOrder, recordPayment, StoreUnavailableError, updateOrder } from "@/lib/repos/orders";
import { checkoutRequestSchema } from "@/lib/validations";

/**
 * POST /api/payments/create-order
 * Validates details, re-prices the cart and coupon on the server, stores the order as
 * pending_payment, then creates a Razorpay order for exactly that amount.
 */
export async function POST(request: Request) {
  if (!availablePaymentMethods().includes("razorpay")) {
    return jsonError(503, "Online payments are not configured for this store yet.");
  }
  const parsed = checkoutRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, "Please check your details.", fieldErrors(parsed.error.issues));
  if (parsed.data.paymentMethod !== "razorpay") return jsonError(400, "Invalid payment method for this endpoint.");

  let orderId: string | null = null;
  try {
    const order = await buildOrder(parsed.data, await loadCatalog());
    orderId = order.id;
    await insertOrder(order);
    const rzp = await createRazorpayOrder({ amountPaise: order.totalPaise, receipt: order.orderNumber, notes: { order_id: order.id } });
    await updateOrder(order.id, { razorpayOrderId: rzp.id });
    await recordPayment({ orderId: order.id, provider: "razorpay", providerOrderId: rzp.id, providerPaymentId: null, amountPaise: order.totalPaise, status: "created", source: "checkout" });

    return Response.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId: rzp.id,
      amount: rzp.amount,
      currency: rzp.currency,
      keyId: getPublicKeyId(),
      businessName: siteConfig.name,
      prefill: { name: order.customer.name, email: order.customer.email, contact: order.customer.phone },
    });
  } catch (err) {
    if (err instanceof CheckoutError) return jsonError(err.status, err.message, err.details);
    if (err instanceof StoreUnavailableError) return jsonError(503, err.message);
    console.error("[payments/create-order]", err);
    if (orderId) await updateOrder(orderId, { paymentStatus: "failed", orderStatus: "cancelled" }).catch(() => null);
    return jsonError(502, "We couldn't start the payment. Please try again in a moment.");
  }
}
