"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/product/ProductImage";
import { VariantSelector } from "@/components/product/VariantSelector";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { useCatalog } from "@/context/CatalogContext";
import { useCart } from "@/hooks/useCart";
import { AVAILABILITY_LABEL, availabilityOf, defaultVariant, findCategory, findVariant } from "@/lib/catalog-utils";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";

/** Lightweight product preview with size selection and add-to-cart, opened from product cards. */
export function QuickView({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const catalog = useCatalog();
  const { addItem, openDrawer } = useCart();
  const [variantId, setVariantId] = useState(() => defaultVariant(product).id);
  const [qty, setQty] = useState(1);
  const panel = useRef<HTMLDivElement>(null);
  const variant = findVariant(product, variantId) ?? defaultVariant(product);
  const availability = availabilityOf(variant);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
          <motion.button
            type="button"
            aria-label="Close quick view"
            className="absolute inset-0 cursor-default bg-forest-deep/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
            tabIndex={-1}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto bg-ivory shadow-2xl focus:outline-none sm:grid-cols-2"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center bg-ivory/80 text-forest hover:text-gold-deep">
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-square bg-gradient-to-b from-parchment to-ivory-deep p-8">
              <ProductImage product={product} variant={variant} idSuffix="-qv" sizes="400px" />
            </div>
            <div className="flex flex-col p-6 sm:p-8">
              <p className="eyebrow text-[0.62rem] text-gold-deep">{findCategory(catalog, product.categoryId)?.name}</p>
              <h2 className="mt-2 text-3xl leading-tight text-forest">{product.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{product.shortDescription}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="font-display text-3xl text-forest">{formatPrice(variant.price)}</span>
                {variant.compareAtPrice && variant.compareAtPrice > variant.price && (
                  <span className="text-ink/45 line-through">{formatPrice(variant.compareAtPrice)}</span>
                )}
                <Badge tone={availability === "out_of_stock" ? "muted" : availability === "low_stock" ? "warning" : "gold"}>{AVAILABILITY_LABEL[availability]}</Badge>
                {product.isSample && <Badge tone="sample">Sample data</Badge>}
              </div>
              <div className="mt-5">
                <VariantSelector variants={product.variants} value={variant.id} onChange={setVariantId} name={`qv-${product.slug}`} size="sm" />
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <QuantitySelector value={qty} onChange={setQty} size="sm" disabled={availability === "out_of_stock"} />
                <Button
                  variant="secondary"
                  disabled={availability === "out_of_stock"}
                  onClick={() => {
                    addItem(product.slug, variant.id, qty);
                    onClose();
                    openDrawer();
                  }}
                  className="flex-1"
                >
                  <ShoppingBag className="h-4 w-4" /> {availability === "out_of_stock" ? "Out of Stock" : "Add to Cart"}
                </Button>
              </div>
              <Link href={`/product/${product.slug}`} onClick={onClose} className="mt-auto pt-6 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep hover:text-forest">
                View full details →
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
