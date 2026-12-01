"use client";

import { Check, Eye, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ProductImage } from "@/components/product/ProductImage";
import { QuickView } from "@/components/product/QuickView";
import { VariantSelector } from "@/components/product/VariantSelector";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useCatalog } from "@/context/CatalogContext";
import { useCart } from "@/hooks/useCart";
import { AVAILABILITY_LABEL, availabilityOf, defaultVariant, findCategory, findVariant } from "@/lib/catalog-utils";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product, priority, compact = false }: { product: Product; priority?: boolean; compact?: boolean }) {
  const catalog = useCatalog();
  const { addItem, openDrawer } = useCart();
  const [variantId, setVariantId] = useState(() => defaultVariant(product).id);
  const [added, setAdded] = useState(false);
  const [quickView, setQuickView] = useState(false);
  const closeQuickView = useCallback(() => setQuickView(false), []);
  const variant = findVariant(product, variantId) ?? defaultVariant(product);
  const availability = availabilityOf(variant);
  const soldOut = availability === "out_of_stock";
  const href = `/product/${product.slug}`;
  const category = findCategory(catalog, product.categoryId);

  const onAdd = () => {
    addItem(product.slug, variant.id, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
    openDrawer();
  };

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-gradient-to-b from-parchment/80 to-ivory-deep" aria-label={`View ${product.name}`}>
          <div aria-hidden className="absolute inset-x-10 bottom-8 top-14 rounded-full bg-gold/15 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60" />
          <div className="relative h-full w-full p-5 transition-transform duration-[900ms] ease-[var(--ease-luxe)] group-hover:-translate-y-2 group-hover:scale-[1.03]">
            <ProductImage product={product} variant={variant} priority={priority} />
          </div>
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.isNew && <Badge tone="forest">New</Badge>}
          {availability === "low_stock" && <Badge tone="warning">{AVAILABILITY_LABEL.low_stock}</Badge>}
          {product.isSample && <Badge tone="sample">Sample data</Badge>}
        </div>
        <button
          type="button"
          onClick={() => setQuickView(true)}
          className="absolute bottom-3 right-3 flex h-9 items-center gap-1.5 bg-ivory/90 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-forest shadow-sm backdrop-blur transition-all duration-500 hover:bg-forest hover:text-ivory focus-visible:opacity-100 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="h-3.5 w-3.5" /> Quick view
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-5">
        <p className="eyebrow text-[0.6rem] text-gold-deep">{category?.shortName ?? category?.name}</p>
        <h3 className="mt-2 font-display text-[1.55rem] leading-tight text-forest">
          <Link href={href} className="transition-colors hover:text-gold-deep">
            {product.name}
          </Link>
        </h3>
        {!compact && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/65">{product.shortDescription}</p>}

        {product.variants.filter((v) => v.active).length > 1 && (
          <div className="mt-4">
            <VariantSelector variants={product.variants} value={variant.id} onChange={setVariantId} size="sm" name={`card-${product.slug}`} />
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-[1.65rem] leading-none text-forest">{formatPrice(variant.price)}</span>
            {variant.compareAtPrice && variant.compareAtPrice > variant.price && (
              <span className="text-sm text-ink/45 line-through">{formatPrice(variant.compareAtPrice)}</span>
            )}
          </p>
          <Link href={href} className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-forest/70 underline-offset-4 hover:text-forest hover:underline">
            Details
          </Link>
        </div>
        <Button
          onClick={onAdd}
          disabled={soldOut}
          variant="secondary"
          className="mt-4 w-full"
          aria-label={soldOut ? `${product.name} ${variant.label} is out of stock` : `Add ${product.name} ${variant.label} to cart`}
        >
          {soldOut ? "Out of Stock" : added ? (<><Check className="h-4 w-4" /> Added</>) : (<><ShoppingBag className="h-4 w-4" /> Add to Cart</>)}
        </Button>
      </div>
      <QuickView product={product} open={quickView} onClose={closeQuickView} />
    </article>
  );
}
