"use client";

import { availabilityOf } from "@/lib/catalog-utils";
import type { ProductVariant } from "@/types/product";
import { cn } from "@/lib/utils";

interface VariantSelectorProps {
  variants: ProductVariant[];
  value: string;
  onChange: (variantId: string) => void;
  size?: "sm" | "md";
  name: string;
}

/** Pack-size picker (weight, volume or count) rendered as an accessible radio group. */
export function VariantSelector({ variants, value, onChange, size = "md", name }: VariantSelectorProps) {
  const list = variants.filter((v) => v.active);
  return (
    <fieldset>
      <legend className="sr-only">Choose size</legend>
      <div className="flex flex-wrap gap-2">
        {list.map((v) => {
          const soldOut = availabilityOf(v) === "out_of_stock";
          const selected = v.id === value;
          return (
            <label
              key={v.id}
              className={cn(
                "relative inline-flex select-none items-center justify-center border text-center font-semibold transition-all duration-300",
                size === "sm" ? "h-8 min-w-12 px-2.5 text-[0.7rem]" : "h-11 min-w-16 px-4 text-sm",
                selected ? "border-forest bg-forest text-ivory" : "border-forest/20 text-forest hover:border-forest/60",
                soldOut && "cursor-not-allowed border-dashed text-ink/35 line-through hover:border-forest/20",
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold",
              )}
            >
              <input type="radio" name={name} value={v.id} checked={selected} disabled={soldOut} onChange={() => onChange(v.id)} className="sr-only" />
              {v.label}
              {soldOut && <span className="sr-only"> (out of stock)</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
