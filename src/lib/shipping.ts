import { shippingConfig } from "@/config/shipping";

/** Delivery fee for a cart, applied to the subtotal after discounts. */
export function calculateShipping(discountedSubtotal: number): number {
  if (discountedSubtotal <= 0) return 0;
  const { flatRate, freeShippingThreshold } = shippingConfig;
  if (freeShippingThreshold !== null && discountedSubtotal >= freeShippingThreshold) return 0;
  return flatRate;
}

export function codFeeFor(method: string | undefined): number {
  return method === "cod" ? shippingConfig.codFee : 0;
}
