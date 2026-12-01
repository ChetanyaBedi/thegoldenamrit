"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY_PER_LINE } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  label?: string;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_QUANTITY_PER_LINE,
  size = "md",
  label = "Quantity",
  disabled,
}: QuantitySelectorProps) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-11";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-stretch border border-forest/20 bg-ivory", h, disabled && "opacity-50")}
    >
      <button
        type="button"
        className={cn(w, "grid place-items-center text-forest transition-colors hover:bg-forest/5 disabled:opacity-30")}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <output aria-live="polite" className="grid min-w-10 place-items-center px-1 text-sm font-semibold tabular-nums text-ink">
        {value}
      </output>
      <button
        type="button"
        className={cn(w, "grid place-items-center text-forest transition-colors hover:bg-forest/5 disabled:opacity-30")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
