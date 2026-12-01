import type { ReactNode } from "react";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { shippingConfig } from "@/config/shipping";
import type { PricedCart } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";

export function CartSummary({ cart, children, title = "Order Summary", before }: { cart: PricedCart; children?: ReactNode; title?: string; before?: ReactNode }) {
  const { freeShippingThreshold, isSample } = shippingConfig;
  const afterDiscount = cart.subtotal - cart.discount;
  const remainingForFree =
    freeShippingThreshold !== null && afterDiscount > 0 && afterDiscount < freeShippingThreshold ? freeShippingThreshold - afterDiscount : 0;

  return (
    <section aria-label={title} className="border border-forest/10 bg-ivory-deep/50 p-6 sm:p-8">
      <h2 className="font-display text-2xl text-forest">{title}</h2>
      {before && <div className="mt-6">{before}</div>}
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink/65">Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})</dt>
          <dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd>
        </div>
        {cart.discount > 0 && cart.coupon?.ok && (
          <div className="flex justify-between text-forest">
            <dt>Discount ({cart.coupon.code})</dt>
            <dd className="tabular-nums">−{formatPrice(cart.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink/65">Shipping</dt>
          <dd className="tabular-nums">{cart.shipping === 0 ? (cart.subtotal > 0 ? "Free" : "—") : formatPrice(cart.shipping)}</dd>
        </div>
        {cart.codFee > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink/65">Cash on Delivery fee</dt>
            <dd className="tabular-nums">{formatPrice(cart.codFee)}</dd>
          </div>
        )}
        <div className="gold-rule !my-5 opacity-60" />
        <div className="flex items-baseline justify-between">
          <dt className="eyebrow text-forest">Total</dt>
          <dd data-testid="cart-total" className="font-display text-3xl tabular-nums text-forest">{formatPrice(cart.total)}</dd>
        </div>
      </dl>
      {remainingForFree > 0 && <p className="mt-4 text-xs text-gold-deep">Add {formatPrice(remainingForFree)} more for free shipping.</p>}
      {isSample && <SampleNotice className="mt-4">Shipping rates are placeholder values and will be confirmed before launch.</SampleNotice>}
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
