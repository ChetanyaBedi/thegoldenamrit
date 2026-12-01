/** Visual accent used sparingly per category; every accent still sits inside the core brand palette. */
export type CategoryAccent = "gold" | "terracotta" | "amber" | "botanical" | "sage" | "forest";

/** Built-in illustration used until a category photograph is uploaded. */
export type CategoryArt = "hing" | "spices" | "oils" | "whole-spices" | "essentials" | "combos";

export interface Subcategory {
  id: string;
  name: string;
}

export interface Category {
  /** URL slug, e.g. "spices" → /shop/spices */
  id: string;
  name: string;
  /** Short label for navigation, e.g. "Spices" */
  shortName: string;
  tagline: string;
  description: string;
  /** Longer editorial copy for the category page */
  story: string[];
  accent: CategoryAccent;
  art: CategoryArt;
  image: { src: string; alt: string } | null;
  subcategories: Subcategory[];
  sortOrder: number;
  active: boolean;
  seo: { title?: string; description?: string };
}
