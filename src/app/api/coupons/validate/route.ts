import { jsonError, readJson } from "@/lib/api";
import { loadCatalog } from "@/lib/catalog";
import { resolveCoupon } from "@/lib/orders";
import { priceCart } from "@/lib/pricing";
import { couponCheckSchema } from "@/lib/validations";

/** POST /api/coupons/validate — server-side coupon check for the cart. The order endpoint re-validates. */
export async function POST(request: Request) {
  const parsed = couponCheckSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, "Please enter a coupon code.");
  try {
    const catalog = await loadCatalog();
    const cart = priceCart(parsed.data.items, catalog);
    const result = await resolveCoupon(parsed.data.code, cart, catalog, parsed.data.email || undefined);
    return Response.json(result);
  } catch (err) {
    console.error("[coupons/validate]", err);
    return jsonError(500, "This code couldn't be checked. Please try again.");
  }
}
