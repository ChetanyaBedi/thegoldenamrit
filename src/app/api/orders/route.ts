import { revalidateTag } from "next/cache";
import { fieldErrors, jsonError, readJson } from "@/lib/api";
import { CATALOG_TAG, loadCatalog } from "@/lib/catalog";
import { commitOrder } from "@/lib/inventory";
import { buildOrder, CheckoutError, toConfirmation } from "@/lib/orders";
import { availablePaymentMethods } from "@/lib/payments";
import { insertOrder, StoreUnavailableError } from "@/lib/repos/orders";
import { checkoutRequestSchema } from "@/lib/validations";

/**
 * POST /api/orders — orders that don't go through Razorpay:
 * - "cod":  Cash on Delivery (only when ENABLE_COD=true). Stock is reserved immediately.
 * - "test": development/test checkout. Recorded as test / no payment; stock untouched.
 * Online payments must use /api/payments/create-order.
 */
export async function POST(request: Request) {
  const parsed = checkoutRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, "Please check your details.", fieldErrors(parsed.error.issues));
  const { paymentMethod } = parsed.data;

  if (paymentMethod === "razorpay") return jsonError(400, "Online payments must be started from /api/payments/create-order.");
  if (!availablePaymentMethods().includes(paymentMethod)) {
    return jsonError(403, paymentMethod === "cod" ? "Cash on Delivery isn't available right now." : "Test orders are disabled on this store.");
  }

  try {
    const order = await buildOrder(parsed.data, await loadCatalog());
    await insertOrder(order);
    const final = paymentMethod === "cod" ? ((await commitOrder(order.id, {}, { orderId: order.id, provider: "cod", providerOrderId: null, providerPaymentId: null, amountPaise: order.totalPaise, status: "created", source: "checkout" })) ?? order) : order;
    if (paymentMethod === "cod") revalidateTag(CATALOG_TAG, "max");
    return Response.json({ orderId: order.id, confirmation: toConfirmation(final) }, { status: 201 });
  } catch (err) {
    if (err instanceof CheckoutError) return jsonError(err.status, err.message, err.details);
    if (err instanceof StoreUnavailableError) return jsonError(503, err.message);
    console.error("[orders] failed to create order", err);
    return jsonError(500, "We couldn't place your order. Please try again.");
  }
}
