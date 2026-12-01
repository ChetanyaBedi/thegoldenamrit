"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductImage } from "@/components/product/ProductImage";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useCatalog } from "@/context/CatalogContext";
import { useCart } from "@/hooks/useCart";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { combosContaining, defaultVariant, findProduct, frequentlyBoughtWith, relatedProducts } from "@/lib/catalog-utils";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";

/** "Frequently bought together" — from manually configured pairings only. */
export function FrequentlyBoughtTogether({ product }: { product: Product }) {
  const catalog = useCatalog();
  const { addItem, openDrawer } = useCart();
  const others = frequentlyBoughtWith(catalog, product);
  const all = [product, ...others];
  const [selected, setSelected] = useState(() => new Set(all.map((p) => p.slug)));
  if (others.length === 0) return null;

  const chosen = all.filter((p) => selected.has(p.slug));
  const total = chosen.reduce((s, p) => s + defaultVariant(p).price, 0);

  return (
    <section aria-labelledby="fbt-title" className="border-t border-forest/10 py-16">
      <Container>
        <h2 id="fbt-title" className="text-3xl text-forest sm:text-4xl">Frequently bought together</h2>
        <p className="mt-2 text-sm text-ink/55">Suggested pairings chosen by our team.</p>
        <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-center">
          <ul className="flex flex-wrap items-center gap-3">
            {all.map((p, i) => (
              <li key={p.slug} className="flex items-center gap-3">
                {i > 0 && <Plus aria-hidden className="h-5 w-5 text-gold-deep" />}
                <label className="group relative block w-32 cursor-pointer sm:w-40">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={selected.has(p.slug)}
                    onChange={(e) => {
                      const next = new Set(selected);
                      if (e.target.checked) next.add(p.slug);
                      else next.delete(p.slug);
                      setSelected(next);
                    }}
                  />
                  <div className="aspect-square bg-parchment/70 p-3 ring-1 ring-forest/10 transition peer-checked:ring-2 peer-checked:ring-gold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-gold">
                    <ProductImage product={p} variant={defaultVariant(p)} idSuffix="-fbt" sizes="160px" />
                  </div>
                  <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center border border-forest/30 bg-ivory peer-checked:border-forest peer-checked:bg-forest">
                    {selected.has(p.slug) && <Check className="h-3 w-3 text-ivory" />}
                  </span>
                  <span className="mt-2 block text-sm leading-tight text-forest">{p.name}</span>
                  <span className="text-xs text-ink/55">{defaultVariant(p).label} · {formatPrice(defaultVariant(p).price)}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="lg:ml-auto lg:text-right">
            <p className="text-sm text-ink/60">Total for {chosen.length} {chosen.length === 1 ? "item" : "items"}</p>
            <p className="font-display text-3xl text-forest">{formatPrice(total)}</p>
            <Button
              className="mt-3"
              variant="secondary"
              disabled={chosen.length === 0}
              onClick={() => {
                chosen.forEach((p) => addItem(p.slug, defaultVariant(p).id, 1));
                openDrawer();
              }}
            >
              Add selected to cart
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Shelf({ title, products, id }: { title: string; products: Product[]; id: string }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby={id} className="py-16">
      <Container>
        <h2 id={id} className="text-3xl text-forest sm:text-4xl">{title}</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} compact />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** "You may also like" (configured + same category) and combos that contain this product. */
export function RelatedProducts({ product }: { product: Product }) {
  const catalog = useCatalog();
  const combos = combosContaining(catalog, product).slice(0, 4);
  return (
    <div className="bg-ivory-deep/60">
      <Shelf id="related-title" title="You may also like" products={relatedProducts(catalog, product)} />
      {combos.length > 0 && <Shelf id="combo-title" title="Find it in these collections" products={combos} />}
    </div>
  );
}

/** Products viewed earlier in this browser. */
export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const catalog = useCatalog();
  const slugs = useRecentlyViewed();
  const products = slugs
    .filter((s) => s !== exclude)
    .map((s) => findProduct(catalog, s))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="recent-title" className="border-t border-forest/10 py-14">
      <Container>
        <h2 id="recent-title" className="eyebrow text-gold-deep">Recently viewed</h2>
        <ul className="mt-6 flex gap-5 overflow-x-auto pb-2">
          {products.map((p) => (
            <li key={p.slug} className="w-36 shrink-0">
              <Link href={`/product/${p.slug}`} className="group block">
                <div className="aspect-square bg-parchment/70 p-3 transition-transform group-hover:-translate-y-1">
                  <ProductImage product={p} variant={defaultVariant(p)} idSuffix="-rv" sizes="144px" />
                </div>
                <p className="mt-2 text-sm leading-tight text-forest">{p.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
