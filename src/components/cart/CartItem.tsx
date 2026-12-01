"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/product/ProductImage";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { useCart } from "@/hooks/useCart";
import { availabilityOf } from "@/lib/catalog-utils";
import type { PricedLine } from "@/lib/pricing";
import { cn, formatPrice } from "@/lib/utils";

export function CartItem({ line, compact = false }: { line: PricedLine; compact?: boolean }) {
  const { removeItem, setQuantity, changeVariant } = useCart();
  const { product, variant } = line;
  const selectId = `variant-${line.productSlug}-${line.variantId}${compact ? "-c" : ""}`;

  return (
    <div className={cn("flex gap-4", !compact && "sm:gap-6")}>
      <Link
        href={`/product/${product.slug}`}
        className={cn(
          "relative shrink-0 overflow-hidden bg-parchment/70",
          compact ? "h-24 w-20" : "h-32 w-28 sm:h-36 sm:w-32",
        )}
        aria-label={product.name}
      >
        <ProductImage product={product} variant={variant} idSuffix={compact ? "-cd" : "-ci"} sizes="128px" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/product/${product.slug}`} className="font-display text-xl leading-tight text-forest hover:text-gold-deep">
              {product.name}
            </Link>
            <p className="mt-0.5 text-xs text-ink/55">{formatPrice(line.unitPrice)} each</p>
          </div>
          <button
            type="button"
            onClick={() => removeItem(line.productSlug, line.variantId)}
            className="grid h-8 w-8 shrink-0 place-items-center text-ink/45 transition-colors hover:text-brown"
            aria-label={`Remove ${product.name} ${variant.label} from cart`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={selectId} className="sr-only">
              Pack size
            </label>
            <select
              id={selectId}
              value={line.variantId}
              onChange={(e) => changeVariant(line.productSlug, line.variantId, e.target.value)}
              className="h-9 border border-forest/20 bg-ivory px-2 text-sm text-ink focus:border-gold"
            >
              {product.variants.filter((v) => v.active).map((v) => {
                const soldOut = availabilityOf(v) === "out_of_stock";
                return (
                  <option key={v.id} value={v.id} disabled={soldOut}>
                    {v.label}
                    {soldOut ? " (out of stock)" : ""}
                  </option>
                );
              })}
            </select>
            <QuantitySelector
              size="sm"
              value={line.quantity}
              onChange={(q) => setQuantity(line.productSlug, line.variantId, q)}
              label={`Quantity for ${product.name}`}
              max={variant.trackInventory ? Math.max(1, Math.min(20, variant.stockQuantity)) : undefined}
            />
          </div>
          <p className="font-semibold tabular-nums text-forest">{formatPrice(line.lineTotal)}</p>
        </div>
      </div>
    </div>
  );
}
