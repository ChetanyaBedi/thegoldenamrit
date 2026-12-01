import type { FoodLabel, MeasurementUnit, ProductSpec, ProductType } from "@/types/product";

/** Units supported by the catalogue (weight, volume and count). */
export const UNITS: { id: MeasurementUnit; label: string }[] = [
  { id: "g", label: "grams (g)" },
  { id: "kg", label: "kilograms (kg)" },
  { id: "ml", label: "millilitres (ml)" },
  { id: "l", label: "litres (L)" },
  { id: "pcs", label: "pieces" },
  { id: "pack", label: "packs" },
];

export const PRODUCT_TYPES: { id: ProductType; label: string }[] = [
  { id: "hing", label: "Hing" },
  { id: "ground-spice", label: "Ground spice" },
  { id: "blended-masala", label: "Blended masala" },
  { id: "whole-spice", label: "Whole spice" },
  { id: "seed", label: "Seed / kitchen essential" },
  { id: "oil", label: "Cooking oil" },
  { id: "combo", label: "Combo / gift box" },
];

/**
 * Specification rows expected for each product type. Values left `null` are shown
 * as "To be confirmed" so the owner can see what still needs verified information.
 */
export const SPEC_TEMPLATES: Record<ProductType, string[]> = {
  hing: ["Form"],
  "ground-spice": ["Form"],
  "blended-masala": ["Form"],
  "whole-spice": ["Form"],
  seed: ["Form"],
  oil: ["Oil type", "Processing method", "Packaging material"],
  combo: [],
};

export function specsFor(type: ProductType, known: Record<string, string> = {}): ProductSpec[] {
  return SPEC_TEMPLATES[type].map((label) => ({ label, value: known[label] ?? null }));
}

export const EMPTY_LABEL: FoodLabel = {
  ingredients: null,
  allergens: null,
  netQuantityNote: null,
  manufacturer: null,
  packer: null,
  fssaiLicence: null,
  countryOfOrigin: null,
  bestBefore: null,
  batchInfo: null,
  manufacturingDate: null,
  nutrition: null,
  customerCare: null,
};

export const LABEL_FIELDS: { key: keyof FoodLabel; label: string }[] = [
  { key: "ingredients", label: "Ingredients" },
  { key: "allergens", label: "Allergen declaration" },
  { key: "netQuantityNote", label: "Net quantity" },
  { key: "manufacturer", label: "Manufactured by" },
  { key: "packer", label: "Packed / marketed by" },
  { key: "fssaiLicence", label: "FSSAI licence no." },
  { key: "countryOfOrigin", label: "Country of origin" },
  { key: "bestBefore", label: "Best before" },
  { key: "batchInfo", label: "Batch information" },
  { key: "manufacturingDate", label: "Date of manufacture / packing" },
  { key: "nutrition", label: "Nutritional information" },
  { key: "customerCare", label: "Customer care" },
];

export function formatMeasure(value: number, unit: MeasurementUnit): string {
  const n = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  switch (unit) {
    case "l":
      return `${n} L`;
    case "pcs":
      return `${n} ${value === 1 ? "piece" : "pieces"}`;
    case "pack":
      return `${n} ${value === 1 ? "pack" : "packs"}`;
    default:
      return `${n} ${unit}`;
  }
}
