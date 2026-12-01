import { cacheLife, cacheTag } from "next/cache";
import { mergeSettings, type EditableSettings } from "@/config/site";
import { approvedReviews, bestSellerSlugs, readSetting } from "@/lib/repos/content";
import type { Review } from "@/types/payment";

/** Cached, tagged reads used by storefront pages. Admin actions call updateTag(<tag>) after edits. */

export const SETTINGS_TAG = "settings";
export const SALES_TAG = "sales";
export const REVIEWS_TAG = "reviews";

/** Announcement, contact & social settings: admin-saved values over config defaults. */
export async function getSiteSettings(): Promise<EditableSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("max");
  const saved = await readSetting<Partial<EditableSettings>>("site").catch(() => null);
  const merged: EditableSettings = mergeSettings(saved);
  if (!merged.contact.whatsapp && process.env.WHATSAPP_NUMBER) {
    merged.contact = { ...merged.contact, whatsapp: process.env.WHATSAPP_NUMBER.replace(/\D/g, "") || null };
  }
  return merged;
}

/** Best-selling product slugs from genuine paid orders; empty means "don't show best sellers". */
export async function getBestSellers(): Promise<string[]> {
  "use cache";
  cacheTag(SALES_TAG);
  cacheLife("hours");
  return bestSellerSlugs().catch(() => []);
}

/** Approved, verified-purchase reviews for a product. */
export async function getProductReviews(slug: string): Promise<Review[]> {
  "use cache";
  cacheTag(REVIEWS_TAG, `reviews:${slug}`);
  cacheLife("max");
  return approvedReviews(slug).catch(() => []);
}
