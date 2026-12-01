import { fieldErrors, jsonError, readJson } from "@/lib/api";
import { isDatabaseConfigured } from "@/lib/db";
import { findPurchase, insertReview } from "@/lib/repos/content";
import { reviewSchema } from "@/lib/validations";

/**
 * POST /api/reviews — accepts a review only when the order number + email match a real
 * (non-test, non-cancelled) order containing the product. Reviews start as "pending" and
 * appear after approval in /admin/reviews.
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return jsonError(503, "Reviews aren't open yet.");
  const parsed = reviewSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message ?? "Please check your review.", fieldErrors(parsed.error.issues));
  const r = parsed.data;
  try {
    const orderId = await findPurchase(r.orderNumber, r.email, r.productSlug);
    if (!orderId) return jsonError(403, "We couldn't find an order with that number and email containing this product.");
    const created = await insertReview({ productSlug: r.productSlug, orderId, customerName: r.name, rating: r.rating, title: r.title || null, body: r.body });
    if (!created) return jsonError(409, "You've already reviewed this product for that order.");
    return Response.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[reviews]", err);
    return jsonError(500, "We couldn't save your review. Please try again.");
  }
}
