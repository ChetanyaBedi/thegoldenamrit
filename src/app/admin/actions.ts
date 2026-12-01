"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  assertAdmin,
  AuthError,
  authConfigured,
  clearLoginFailures,
  clearSessionCookie,
  hashPassword,
  loginThrottled,
  recordLoginFailure,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { restockOrder } from "@/lib/inventory";
import { deleteProduct, loadCatalogFromDb, recordStockAdjustments, saveProduct, setProductActive, upsertCategory } from "@/lib/repos/catalog";
import { writeSetting, setReviewStatus } from "@/lib/repos/content";
import { saveCoupon, setCouponActive } from "@/lib/repos/coupons";
import { deleteRecipe, getRecipeFromDb, importSeedRecipes, saveRecipe, setRecipeActive } from "@/lib/repos/recipes";
import { RECIPES_TAG } from "@/lib/recipes";
import { getOrderById, updateOrder } from "@/lib/repos/orders";
import { activeOwnerCount, createAdmin, findAdminForLogin, getAdminById, setAdminActive, touchLogin } from "@/lib/repos/users";
import { REVIEWS_TAG, SALES_TAG, SETTINGS_TAG } from "@/lib/storefront";
import { adminUserInputSchema, categoryInputSchema, couponInputSchema, productInputSchema, recipeInputSchema, settingsInputSchema } from "@/lib/validations";
import { ORDER_STATUSES, type OrderStatus, type PaymentStatus } from "@/types/order";

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

function fail(err: unknown): ActionResult {
  if (err instanceof AuthError) return { ok: false, error: err.message };
  if (err instanceof z.ZodError) {
    const fe: Record<string, string[]> = {};
    for (const i of err.issues) (fe[i.path.join(".")] ??= []).push(i.message);
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fe };
  }
  const message = err instanceof Error ? err.message : "Something went wrong.";
  if (/duplicate key/.test(message)) return { ok: false, error: "That ID, slug, SKU or code is already in use." };
  console.error("[admin action]", err);
  return { ok: false, error: "Something went wrong. Please try again." };
}

/* ── Auth ────────────────────────────────────────────────────────────── */

export async function loginAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const config = authConfigured();
  if (!config.ok) return { ok: false, error: `Admin sign-in is disabled: ${config.reason}` };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { ok: false, error: "Enter your email and password." };
  if (loginThrottled(email)) return { ok: false, error: "Too many attempts. Please wait 15 minutes and try again." };

  const user = await findAdminForLogin(email).catch(() => null);
  const valid = user ? verifyPassword(password, user.passwordHash) : verifyPassword(password, hashPassword("timing-equaliser"));
  if (!user || !valid || !user.active) {
    recordLoginFailure(email);
    return { ok: false, error: "Incorrect email or password." };
  }
  clearLoginFailures(email);
  await touchLogin(user.id);
  await setSessionCookie(user.id);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/admin/login");
}

/* ── Products ────────────────────────────────────────────────────────── */

export async function saveProductAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageCatalog");
    const data = productInputSchema.parse(JSON.parse(json));
    const skus = data.variants.map((v) => v.sku);
    if (new Set(skus).size !== skus.length) return { ok: false, error: "Each variant needs a unique SKU." };
    const ids = data.variants.map((v) => v.id);
    if (new Set(ids).size !== ids.length) return { ok: false, error: "Each variant needs a unique ID." };

    // Log stock changes made in the editor as manual adjustments.
    const existing = (await loadCatalogFromDb({ includeInactive: true })).products.find((p) => p.id === data.id);
    const before = new Map(existing?.variants.map((v) => [v.id, v.stockQuantity]) ?? []);

    await saveProduct(data);
    await recordStockAdjustments(data.variants.map((v) => ({ variantId: v.id, change: v.stockQuantity - (before.get(v.id) ?? 0) })));
    updateTag(CATALOG_TAG);
    return { ok: true, message: "Product saved.", id: data.id };
  } catch (err) {
    return fail(err);
  }
}

export async function setProductActiveAction(id: string, active: boolean): Promise<ActionResult> {
  try {
    await assertAdmin("manageCatalog");
    await setProductActive(id, active);
    updateTag(CATALOG_TAG);
    return { ok: true, message: active ? "Product is live." : "Product deactivated." };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageCatalog");
    const deleted = await deleteProduct(id);
    if (!deleted) return { ok: false, error: "This product has been ordered before, so it can only be deactivated (order history is kept)." };
    updateTag(CATALOG_TAG);
    return { ok: true, message: "Product deleted." };
  } catch (err) {
    return fail(err);
  }
}

/* ── Categories ──────────────────────────────────────────────────────── */

export async function saveCategoryAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageCatalog");
    const data = categoryInputSchema.parse(JSON.parse(json));
    await upsertCategory(data);
    updateTag(CATALOG_TAG);
    return { ok: true, message: "Category saved.", id: data.id };
  } catch (err) {
    return fail(err);
  }
}

/* ── Orders ──────────────────────────────────────────────────────────── */

const fulfilmentSchema = z.object({
  orderId: z.uuid(),
  orderStatus: z.enum(ORDER_STATUSES as [OrderStatus, ...OrderStatus[]]),
  markCodCollected: z.boolean().optional(),
  courier: z.string().trim().max(60).transform((v) => v || null),
  trackingNumber: z.string().trim().max(80).transform((v) => v || null),
  trackingUrl: z.string().trim().max(300).transform((v) => v || null).refine((v) => v === null || /^https?:\/\//.test(v), { error: "Tracking URL must start with https://" }),
  note: z.string().trim().max(500).transform((v) => v || null),
});

export async function updateOrderAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageOrders");
    const data = fulfilmentSchema.parse(JSON.parse(json));
    const order = await getOrderById(data.orderId);
    if (!order) return { ok: false, error: "Order not found." };
    if (order.paymentMethod === "test" && data.orderStatus !== "test" && data.orderStatus !== "cancelled") {
      return { ok: false, error: "Test orders can't be fulfilled; they were never paid for." };
    }
    if (order.paymentMethod === "razorpay" && order.paymentStatus !== "paid" && ["processing", "shipped", "delivered"].includes(data.orderStatus)) {
      return { ok: false, error: "This order hasn't been paid, so it can't be moved to fulfilment." };
    }
    let paymentStatus: PaymentStatus | undefined;
    if (data.markCodCollected && order.paymentMethod === "cod") paymentStatus = "cod_collected";
    if (data.orderStatus === "cancelled" && order.orderStatus !== "cancelled") await restockOrder(order.id);
    await updateOrder(order.id, {
      orderStatus: data.orderStatus,
      paymentStatus,
      fulfilment: { courier: data.courier, trackingNumber: data.trackingNumber, trackingUrl: data.trackingUrl, note: data.note },
    });
    updateTag(CATALOG_TAG);
    updateTag(SALES_TAG);
    return { ok: true, message: "Order updated." };
  } catch (err) {
    return fail(err);
  }
}

/* ── Coupons ─────────────────────────────────────────────────────────── */

export async function saveCouponAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageCoupons");
    const raw = JSON.parse(json) as Record<string, unknown>;
    const data = couponInputSchema.parse({ ...raw, code: String(raw.code ?? "").trim().toUpperCase() });
    await saveCoupon({ ...data, usedCount: 0 });
    return { ok: true, message: `Coupon ${data.code} saved.` };
  } catch (err) {
    return fail(err);
  }
}

export async function setCouponActiveAction(code: string, active: boolean): Promise<ActionResult> {
  try {
    await assertAdmin("manageCoupons");
    await setCouponActive(code, active);
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

/* ── Reviews ─────────────────────────────────────────────────────────── */

export async function setReviewStatusAction(id: string, status: "approved" | "rejected" | "pending"): Promise<ActionResult> {
  try {
    await assertAdmin("manageReviews");
    await setReviewStatus(id, status);
    updateTag(REVIEWS_TAG);
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

/* ── Content settings ────────────────────────────────────────────────── */

export async function saveSettingsAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageContent");
    const data = settingsInputSchema.parse(JSON.parse(json));
    await writeSetting("site", data);
    updateTag(SETTINGS_TAG);
    return { ok: true, message: "Content saved. The storefront is updated." };
  } catch (err) {
    return fail(err);
  }
}

/* ── Recipes ─────────────────────────────────────────────────────────── */

export async function saveRecipeAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageContent");
    const { originalSlug, recipe } = recipeInputSchema.parse(JSON.parse(json));
    if (recipe.slug !== originalSlug && (await getRecipeFromDb(recipe.slug))) {
      return { ok: false, error: "Another recipe already uses that slug.", fieldErrors: { "recipe.slug": ["Already in use."] } };
    }
    await saveRecipe(recipe, originalSlug);
    updateTag(RECIPES_TAG);
    return { ok: true, message: "Recipe saved. The storefront is updated.", id: recipe.slug };
  } catch (err) {
    return fail(err);
  }
}

export async function setRecipeActiveAction(slug: string, active: boolean): Promise<ActionResult> {
  try {
    await assertAdmin("manageContent");
    await setRecipeActive(slug, active);
    updateTag(RECIPES_TAG);
    return { ok: true, message: active ? "Recipe is visible." : "Recipe hidden." };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteRecipeAction(slug: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageContent");
    await deleteRecipe(slug);
    updateTag(RECIPES_TAG);
    return { ok: true, message: "Recipe deleted." };
  } catch (err) {
    return fail(err);
  }
}

export async function importStarterRecipesAction(): Promise<ActionResult> {
  try {
    await assertAdmin("manageContent");
    const added = await importSeedRecipes();
    updateTag(RECIPES_TAG);
    return { ok: true, message: added ? `Imported ${added} starter recipe(s).` : "All starter recipes are already present." };
  } catch (err) {
    return fail(err);
  }
}

/* ── Admin users ─────────────────────────────────────────────────────── */

export async function createUserAction(json: string): Promise<ActionResult> {
  try {
    await assertAdmin("manageUsers");
    const data = adminUserInputSchema.parse(JSON.parse(json));
    await createAdmin({ email: data.email, name: data.name, role: data.role, passwordHash: hashPassword(data.password) });
    return { ok: true, message: `${data.email} can now sign in.` };
  } catch (err) {
    return fail(err);
  }
}

export async function setUserActiveAction(id: string, active: boolean): Promise<ActionResult> {
  try {
    const me = await assertAdmin("manageUsers");
    if (id === me.id && !active) return { ok: false, error: "You can't deactivate your own account." };
    if (!active && (await activeOwnerCount()) <= 1) {
      const u = await getAdminById(id);
      if (u?.role === "owner") return { ok: false, error: "Keep at least one active owner." };
    }
    await setAdminActive(id, active);
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}
