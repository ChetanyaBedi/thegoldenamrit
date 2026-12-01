import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { commitOrder } from "@/lib/inventory";
import { verifyWebhookSignature } from "@/lib/payments";
import { getOrderById, getOrderIdByRazorpayOrderId, recordPayment, updateOrder } from "@/lib/repos/orders";
import { SALES_TAG } from "@/lib/storefront";

interface RazorpayEvent {
  event: string;
  payload?: { payment?: { entity?: { id: string; order_id: string; amount: number; status: string } } };
}

/**
 * POST /api/payments/webhook — Razorpay webhook (payment.captured, payment.failed, order.paid).
 * Configure in Razorpay Dashboard → Webhooks with RAZORPAY_WEBHOOK_SECRET.
 * Reconciles payments even if the customer closed the browser before verification.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }
  let event: RazorpayEvent;
  try {
    event = JSON.parse(raw) as RazorpayEvent;
  } catch {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return Response.json({ ok: true, ignored: true });

  try {
    const orderId = await getOrderIdByRazorpayOrderId(payment.order_id);
    if (!orderId) return Response.json({ ok: true, ignored: "unknown order" });
    const order = await getOrderById(orderId);
    if (!order) return Response.json({ ok: true, ignored: "unknown order" });

    if (event.event === "payment.captured" || event.event === "order.paid") {
      if (payment.amount !== order.totalPaise) {
        console.error(`[webhook] amount mismatch for ${order.orderNumber}: ${payment.amount} vs ${order.totalPaise}`);
        return Response.json({ ok: true, flagged: "amount mismatch" });
      }
      await commitOrder(
        order.id,
        { paymentStatus: "paid", orderStatus: order.orderStatus === "pending_payment" ? "confirmed" : order.orderStatus, razorpayPaymentId: payment.id },
        { orderId: order.id, provider: "razorpay", providerOrderId: payment.order_id, providerPaymentId: payment.id, amountPaise: payment.amount, status: "captured", source: "webhook", raw: event },
      );
      revalidateTag(CATALOG_TAG, "max");
      revalidateTag(SALES_TAG, "max");
    } else if (event.event === "payment.failed") {
      await recordPayment({ orderId: order.id, provider: "razorpay", providerOrderId: payment.order_id, providerPaymentId: payment.id, amountPaise: payment.amount, status: "failed", source: "webhook", raw: event });
      if (order.paymentStatus !== "paid") await updateOrder(order.id, { paymentStatus: "failed" });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[webhook]", err);
    // 500 makes Razorpay retry later.
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }
}
