"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters, SORT_OPTIONS, type SortKey } from "@/components/product/ProductFilters";
import { useCatalog } from "@/context/CatalogContext";
import { findCategory, isPurchasable, lowestPrice } from "@/lib/catalog-utils";

/**
 * Reusable product listing for /shop and every /shop/[category] page.
 * One catalogue, one component — filters, search and sorting are synced to the URL.
 */
export function ProductBrowser({ categoryId, bestSellers }: { categoryId?: string; bestSellers: string[] }) {
  const catalog = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const activeCategory = categoryId ? (findCategory(catalog, categoryId) ?? null) : null;

  const q = params.get("q") ?? "";
  const sortParam = params.get("sort") ?? "featured";
  const sort: SortKey = sortParam in SORT_OPTIONS && (sortParam !== "best-selling" || bestSellers.length > 0) ? (sortParam as SortKey) : "featured";
  const state = {
    sub: params.get("sub") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    sort,
    inStock: params.get("instock") === "1",
    onlyNew: params.get("new") === "1",
  };

  // Instant local search text; URL updated after a pause. Adopt URL changes made elsewhere (navbar search).
  const [term, setTerm] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  const [pushedQ, setPushedQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    if (q !== pushedQ) setTerm(q);
  }

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || (k === "sort" && v === "featured")) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (term === q) return;
    const t = window.setTimeout(() => {
      setPushedQ(term);
      update({ q: term });
    }, 350);
    return () => window.clearTimeout(t);
    // Only the search text should re-arm the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  const results = useMemo(() => {
    const needle = term.trim().toLowerCase();
    const min = state.min ? Number(state.min) : null;
    const max = state.max ? Number(state.max) : null;
    let list = catalog.products.filter((p) => {
      if (categoryId && p.categoryId !== categoryId) return false;
      if (state.sub && p.subcategoryId !== state.sub) return false;
      if (state.inStock && !isPurchasable(p)) return false;
      if (state.onlyNew && !p.isNew) return false;
      const price = lowestPrice(p);
      if (min !== null && price < min) return false;
      if (max !== null && price > max) return false;
      if (!needle) return true;
      const cat = findCategory(catalog, p.categoryId);
      return [p.name, p.shortDescription, p.tagline, cat?.name, ...p.highlights, p.productType].join(" ").toLowerCase().includes(needle);
    });
    const rank = new Map(bestSellers.map((s, i) => [s, i]));
    switch (state.sort) {
      case "price-asc":
        list = [...list].sort((a, b) => lowestPrice(a) - lowestPrice(b));
        break;
      case "price-desc":
        list = [...list].sort((a, b) => lowestPrice(b) - lowestPrice(a));
        break;
      case "name":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      case "best-selling":
        list = [...list].sort((a, b) => (rank.get(a.slug) ?? 999) - (rank.get(b.slug) ?? 999));
        break;
      default:
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
    }
    return list;
  }, [catalog, categoryId, term, state.sub, state.min, state.max, state.inStock, state.onlyNew, state.sort, bestSellers]);

  const filtered = Boolean(term || state.sub || state.min || state.max || state.inStock || state.onlyNew);

  return (
    <div>
      <ProductFilters
        state={{ ...state, term }}
        onTermChange={setTerm}
        update={update}
        categories={catalog.categories}
        activeCategory={activeCategory}
        showBestSelling={bestSellers.length > 0}
      />

      <div className="mt-8 flex items-center justify-between text-sm text-ink/60" aria-live="polite">
        <p>
          {results.length} {results.length === 1 ? "product" : "products"}
          {term && (
            <>
              {" "}for <span className="font-semibold text-forest">“{term}”</span>
            </>
          )}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setTerm("");
              setPushedQ("");
              update({ q: null, sub: null, min: null, max: null, instock: null, new: null });
            }}
            className="flex items-center gap-1 text-gold-deep hover:text-forest"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-forest">Nothing matches those filters.</p>
          <p className="mt-2 text-ink/60">Try another search term or clear the filters.</p>
        </div>
      ) : (
        <motion.ul layout className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {results.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.035 }}
              >
                <ProductCard product={p} priority={i < 2} compact />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
