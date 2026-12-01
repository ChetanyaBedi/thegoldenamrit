"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Category } from "@/types/category";
import { cn } from "@/lib/utils";

export const SORT_OPTIONS = {
  featured: "Featured",
  "best-selling": "Best selling",
  newest: "New arrivals first",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name: A–Z",
} as const;
export type SortKey = keyof typeof SORT_OPTIONS;

export interface FilterState {
  term: string;
  sub: string;
  min: string;
  max: string;
  sort: SortKey;
  inStock: boolean;
  onlyNew: boolean;
}

interface ProductFiltersProps {
  state: FilterState;
  onTermChange: (v: string) => void;
  update: (patch: Record<string, string | null>) => void;
  categories: Category[];
  activeCategory: Category | null;
  showBestSelling: boolean;
}

/** Category navigation, subcategory chips, search, price range, availability and sorting. */
export function ProductFilters({ state, onTermChange, update, categories, activeCategory, showBestSelling }: ProductFiltersProps) {
  const [open, setOpen] = useState(false);
  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 shrink-0 items-center whitespace-nowrap px-3.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] transition-colors",
      active ? "bg-forest text-ivory" : "text-forest hover:bg-forest/5",
    );

  return (
    <div className="sticky top-[76px] z-20 -mx-5 border-y border-forest/10 bg-ivory/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 md:top-[84px]">
      <nav aria-label="Shop categories" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        <Link href="/shop" className={chip(!activeCategory)} aria-current={!activeCategory ? "page" : undefined}>
          All Products
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/shop/${c.id}`} className={chip(activeCategory?.id === c.id)} aria-current={activeCategory?.id === c.id ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        {activeCategory && activeCategory.subcategories.length > 0 && (
          <div role="group" aria-label="Filter by type" className="-mx-1 flex gap-1 overflow-x-auto px-1">
            <button type="button" onClick={() => update({ sub: null })} aria-pressed={!state.sub} className={cn(chip(!state.sub), "h-8 border border-forest/15")}>
              All
            </button>
            {activeCategory.subcategories.map((s) => (
              <button key={s.id} type="button" onClick={() => update({ sub: s.id })} aria-pressed={state.sub === s.id} className={cn(chip(state.sub === s.id), "h-8 border border-forest/15")}>
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full sm:w-56">
            <label htmlFor="shop-search" className="sr-only">Search products</label>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              id="shop-search"
              type="search"
              value={state.term}
              onChange={(e) => onTermChange(e.target.value)}
              placeholder="Search products"
              className="h-10 w-full border border-forest/15 bg-ivory pl-9 pr-3 text-sm focus:border-gold"
            />
          </form>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="more-filters"
            className="flex h-10 items-center gap-2 border border-forest/15 px-3 text-sm text-forest hover:border-forest/40"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
          <label htmlFor="shop-sort" className="sr-only">Sort products</label>
          <select id="shop-sort" value={state.sort} onChange={(e) => update({ sort: e.target.value })} className="h-10 border border-forest/15 bg-ivory px-3 text-sm focus:border-gold">
            {Object.entries(SORT_OPTIONS)
              .filter(([k]) => k !== "best-selling" || showBestSelling)
              .map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
          </select>
        </div>
      </div>

      {open && (
        <div id="more-filters" className="mt-3 flex flex-wrap items-end gap-5 border-t border-forest/10 pt-3 text-sm">
          <fieldset className="flex items-end gap-2">
            <legend className="eyebrow mb-1 text-[0.6rem] text-ink/55">Price (₹)</legend>
            <label className="sr-only" htmlFor="price-min">Minimum price</label>
            <input id="price-min" inputMode="numeric" placeholder="Min" value={state.min} onChange={(e) => update({ min: e.target.value.replace(/\D/g, "") })} className="h-9 w-24 border border-forest/15 bg-ivory px-2" />
            <span aria-hidden className="pb-2 text-ink/40">–</span>
            <label className="sr-only" htmlFor="price-max">Maximum price</label>
            <input id="price-max" inputMode="numeric" placeholder="Max" value={state.max} onChange={(e) => update({ max: e.target.value.replace(/\D/g, "") })} className="h-9 w-24 border border-forest/15 bg-ivory px-2" />
          </fieldset>
          <label className="flex h-9 items-center gap-2">
            <input type="checkbox" checked={state.inStock} onChange={(e) => update({ instock: e.target.checked ? "1" : null })} className="h-4 w-4 accent-[#183B2B]" />
            In stock only
          </label>
          <label className="flex h-9 items-center gap-2">
            <input type="checkbox" checked={state.onlyNew} onChange={(e) => update({ new: e.target.checked ? "1" : null })} className="h-4 w-4 accent-[#183B2B]" />
            New arrivals
          </label>
        </div>
      )}
    </div>
  );
}
