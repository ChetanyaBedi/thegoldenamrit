import type { Category } from "@/types/category";

export type MeasurementUnit = "g" | "kg" | "ml" | "l" | "pcs" | "pack";

export type ProductType =
  | "hing"
  | "ground-spice"
  | "blended-masala"
  | "whole-spice"
  | "seed"
  | "oil"
  | "combo";

export type Availability = "in_stock" | "low_stock" | "out_of_stock";

/** Generated packaging illustration used until real photography is uploaded. */
export type PackStyle = "tin" | "jar" | "pouch" | "carton" | "bottle" | "giftbox";
export type PackTone = "forest" | "brown" | "gold" | "sage" | "terracotta" | "amber" | "ivory";
export type PackContent = "powder" | "seeds" | "pods" | "resin" | "leaves" | "sticks" | "liquid" | "none";

export interface ProductImage {
  /** Path under /public (e.g. /images/products/x.jpg) or an uploaded media URL (/api/media/<id>) */
  src: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  /** Display label, e.g. "500 ml", "100 g", "Gift box" */
  label: string;
  measurementValue: number;
  unit: MeasurementUnit;
  /** Selling price in rupees */
  price: number;
  /** Only when a genuine earlier selling price exists */
  compareAtPrice: number | null;
  /** Printed MRP from the label, if supplied */
  mrp: number | null;
  stockQuantity: number;
  /** When false the variant is always purchasable (e.g. made to order) */
  trackInventory: boolean;
  image: ProductImage | null;
  active: boolean;
}

/**
 * Indian food-label information. Every field is supplied and verified by the
 * business. `null` means "not yet provided" and is never displayed as fact.
 */
export interface FoodLabel {
  ingredients: string | null;
  allergens: string | null;
  netQuantityNote: string | null;
  manufacturer: string | null;
  packer: string | null;
  fssaiLicence: string | null;
  countryOfOrigin: string | null;
  bestBefore: string | null;
  batchInfo: string | null;
  manufacturingDate: string | null;
  nutrition: string | null;
  customerCare: string | null;
}

export interface ProductSpec {
  label: string;
  /** `null` = expected for this product type but not yet confirmed */
  value: string | null;
}

export interface BundleItem {
  productSlug: string;
  variantId: string | null;
  quantity: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: Category["id"];
  subcategoryId: string | null;
  productType: ProductType;
  tagline: string;
  shortDescription: string;
  description: string[];
  images: ProductImage[];
  pack: { style: PackStyle; tone: PackTone; content: PackContent; fill: string; lines: [string, string] };
  specifications: ProductSpec[];
  label: FoodLabel;
  usage: string[];
  storage: string[];
  highlights: string[];
  variants: ProductVariant[];
  featured: boolean;
  isNew: boolean;
  active: boolean;
  /** True while names, prices and stock are placeholder data */
  isSample: boolean;
  /** Manually configured recommendations (no invented analytics) */
  relatedSlugs: string[];
  frequentlyBoughtWith: string[];
  /** For combos / gift boxes: what's inside */
  bundleItems: BundleItem[];
  seo: { title?: string; description?: string };
  sortOrder: number;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
  /** Where the catalogue came from — "database" in production, "seed" for local preview */
  source: "database" | "seed";
}
