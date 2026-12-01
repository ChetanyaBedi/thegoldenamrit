"use client";

import { ShoppingBag } from "lucide-react";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { CouponField } from "@/components/cart/CouponField";
import { ButtonLink } from "@/components/ui/Button";
import { Loader } from "@/components/ui/Loader";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { useCart } from "@/hooks/useCart";

export function CartView() {
  const { cart, ready, clearCart } = useCart();

  if (!ready) return <Loader label="Opening your cart" className="py-32" />;

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <ShoppingBag className="h-12 w-12 text-gold" strokeWidth={1.2} />
        <h2 className="mt-6 text-4xl text-forest">Your cart is empty</h2>
        <p className="mt-3 max-w-sm text-ink/60">Hing, spices, oils and more are waiting for your kitchen.</p>
        <ButtonLink href="/shop" className="mt-8" size="lg">
          Explore Our Collection
        </ButtonLink>
        {cart.unavailable.length > 0 && (
          <SampleNotice className="mt-8">Some items previously in your cart are no longer available and were not included.</SampleNotice>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
      <div>
        {cart.limited.length > 0 && (
          <SampleNotice className="mb-6">
            Some quantities were reduced to match the stock available.
          </SampleNotice>
        )}
        {cart.unavailable.length > 0 && (
          <SampleNotice className="mb-6">
            {cart.unavailable.length} item(s) in your cart are out of stock or no longer available and won&apos;t be included at checkout.
          </SampleNotice>
        )}
        <ul className="divide-y divide-forest/10 border-y border-forest/10">
          {cart.lines.map((line) => (
            <li key={`${line.productSlug}-${line.variantId}`} className="py-6">
              <CartItem line={line} />
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-between">
          <ButtonLink href="/shop" variant="ghost" className="text-[0.72rem]">
            ← Continue shopping
          </ButtonLink>
          <button type="button" onClick={clearCart} className="text-xs uppercase tracking-[0.18em] text-ink/50 hover:text-brown">
            Clear cart
          </button>
        </div>
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <CartSummary cart={cart} before={<CouponField />}>
          <ButtonLink href="/checkout" size="lg" className="w-full">
            Proceed to Checkout
          </ButtonLink>
        </CartSummary>
      </div>
    </div>
  );
}
