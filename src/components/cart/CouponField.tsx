"use client";

import { Tag, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCart } from "@/hooks/useCart";

/** Coupon entry. The server validates the code; the discount is re-checked again when the order is placed. */
export function CouponField({ email }: { email?: string }) {
  const { couponCode, couponResult, couponChecking, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!code.trim()) return;
    setError(null);
    const result = await applyCoupon(code.trim(), email);
    if (!result.ok) setError(result.reason);
    else setCode("");
  };

  if (couponCode && couponResult?.ok) {
    return (
      <div className="flex items-center justify-between border border-dashed border-forest/30 bg-forest/[0.04] px-3 py-2 text-sm">
        <span className="flex items-center gap-2 text-forest">
          <Tag className="h-4 w-4 text-gold-deep" /> <strong>{couponResult.code}</strong> applied
        </span>
        <button type="button" onClick={removeCoupon} className="flex items-center gap-1 text-xs text-ink/55 hover:text-brown" aria-label="Remove coupon">
          <X className="h-3.5 w-3.5" /> Remove
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Not a nested <form>: this field may sit inside the checkout form. */}
      <div className="flex gap-2">
        <label htmlFor="coupon-code" className="sr-only">Coupon code</label>
        <input
          id="coupon-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void submit();
            }
          }}
          placeholder="Coupon code"
          autoComplete="off"
          aria-invalid={Boolean(error || (couponCode && couponResult && !couponResult.ok))}
          aria-describedby={error ? "coupon-error" : undefined}
          className="h-10 min-w-0 flex-1 border border-forest/20 bg-ivory px-3 text-sm uppercase tracking-wider focus:border-gold"
        />
        <button type="button" onClick={() => void submit()} disabled={couponChecking || !code.trim()} className="h-10 bg-forest px-4 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ivory disabled:opacity-50">
          {couponChecking ? "Checking…" : "Apply"}
        </button>
      </div>
      {(error || (couponCode && couponResult && !couponResult.ok)) && (
        <p id="coupon-error" role="alert" className="mt-1.5 text-xs text-brown">
          {error ?? (couponResult && !couponResult.ok ? couponResult.reason : "")}
        </p>
      )}
    </div>
  );
}
