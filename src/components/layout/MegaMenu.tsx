"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryMedia } from "@/components/category/CategoryMedia";
import { ProductImage } from "@/components/product/ProductImage";
import { useCatalog } from "@/context/CatalogContext";
import { defaultVariant, lowestPrice, productsInCategory } from "@/lib/catalog-utils";
import { cn, formatPrice } from "@/lib/utils";

/** Desktop "Shop" mega-menu: categories, category imagery and a few featured products. */
export function MegaMenu({ onNavigate, id }: { onNavigate: () => void; id: string }) {
  const catalog = useCatalog();
  const [activeId, setActiveId] = useState(catalog.categories[0]?.id);
  const active = catalog.categories.find((c) => c.id === activeId) ?? catalog.categories[0];
  if (!active) return null;
  const inCategory = productsInCategory(catalog, active.id);
  const picks = [...inCategory.filter((p) => p.featured), ...inCategory.filter((p) => !p.featured)].slice(0, 2);

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-x-0 top-full border-t border-forest/10 bg-ivory text-forest shadow-[0_30px_60px_-30px_rgba(14,37,25,0.45)]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[260px_1fr_1.1fr] gap-10 px-8 py-9">
        <ul aria-label="Shop categories" className="space-y-1">
          {catalog.categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/shop/${c.id}`}
                onClick={onNavigate}
                onMouseEnter={() => setActiveId(c.id)}
                onFocus={() => setActiveId(c.id)}
                className={cn(
                  "group flex items-center justify-between px-3 py-2.5 transition-colors",
                  c.id === active.id ? "bg-forest text-ivory" : "hover:bg-forest/5",
                )}
              >
                <span className="font-display text-xl">{c.name}</span>
                <ArrowRight className={cn("h-4 w-4 transition-transform", c.id === active.id ? "translate-x-0 text-gold" : "-translate-x-1 opacity-0 group-hover:opacity-100")} />
              </Link>
            </li>
          ))}
          <li className="pt-3">
            <Link href="/shop" onClick={onNavigate} className="eyebrow px-3 text-[0.62rem] text-gold-deep hover:text-forest">
              Shop all products →
            </Link>
          </li>
        </ul>

        <Link href={`/shop/${active.id}`} onClick={onNavigate} className="group relative block aspect-[4/3] overflow-hidden" aria-label={`Explore ${active.name}`}>
          <div className="absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-105">
            <CategoryMedia category={active} sizes="420px" />
          </div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 p-5 text-ivory">
            <p className="eyebrow text-[0.6rem] text-gold-light">{active.tagline}</p>
            <p className="mt-1 max-w-xs text-sm text-ivory/80">{active.description}</p>
          </div>
        </Link>

        <div>
          <p className="eyebrow text-[0.62rem] text-gold-deep">Featured in {active.shortName}</p>
          <ul className="mt-4 grid grid-cols-2 gap-5">
            {picks.map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}`} onClick={onNavigate} className="group block">
                  <div className="aspect-square overflow-hidden bg-parchment/70 p-3 transition-transform duration-700 group-hover:-translate-y-1">
                    <ProductImage product={p} variant={defaultVariant(p)} idSuffix="-mm" sizes="200px" />
                  </div>
                  <p className="mt-2 font-display text-lg leading-tight">{p.name}</p>
                  <p className="text-xs text-ink/60">From {formatPrice(lowestPrice(p))}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
