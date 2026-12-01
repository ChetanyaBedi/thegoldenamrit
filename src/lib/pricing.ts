import { availabilityOf, findProduct, findVariant } from "@/lib/catalog-utils";
import type { CouponResult } from "@/lib/coupons";
import { calculateShipping, codFeeFor } from "@/lib/shipping";
import type { Catalog, Product, ProductVariant } from "@/types/product";

/**
 * Pure pricing shared by the browser (display) and the server (authoritative).
 * The server re-prices every order from a fresh catalogue read — client totals are never trusted.
 */

export const MAX_QUANTITY_PER_LINE = 20;

export interface CartLine {
  productSlug: string;
  variantId: string;
  quantity: number;
}

export interface PricedLine extends CartLine {
  product: Product;
  variant: ProductVariant;
  unitPrice: number;
  lineTotal: number;
}

export interface PricedCart {
  lines: PricedLine[];
  /** Lines that no longer exist, are inactive or out of stock */
  unavailable: CartLine[];
  /** Lines asking for more than is in stock (quantity reduced to what's available) */
  limited: { line: CartLine; available: number }[];
  itemCount: number;
  subtotal: number;
  discount: number;
  coupon: CouponResult | null;
  shipping: number;
  codFee: number;
  total: number;
}

export function priceCart(
  input: CartLine[],
  catalog: Pick<Catalog, "products">,
  opts: { coupon?: CouponResult | null; paymentMethod?: string } = {},
): PricedCart {
  const lines: PricedLine[] = [];
  const unavailable: CartLine[] = [];
  const limited: PricedCart["limited"] = [];

  for (const line of input) {
    const product = findProduct(catalog, line.productSlug);
    const variant = product ? findVariant(product, line.variantId) : undefined;
    let quantity = Math.min(Math.max(Math.trunc(line.quantity), 0), MAX_QUANTITY_PER_LINE);
    if (!product || !variant || availabilityOf(variant) === "out_of_stock" || quantity < 1) {
      unavailable.push(line);
      continue;
    }
    if (variant.trackInventory && quantity > variant.stockQuantity) {
      limited.push({ line, available: variant.stockQuantity });
      quantity = variant.stockQuantity;
    }
    lines.push({ ...line, quantity, product, variant, unitPrice: variant.price, lineTotal: round2(variant.price * quantity) });
  }

  const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
  const coupon = opts.coupon ?? null;
  const discount = coupon?.ok ? Math.min(coupon.discount, subtotal) : 0;
  const discounted = round2(subtotal - discount);
  const shipping = calculateShipping(discounted);
  const codFee = lines.length ? codFeeFor(opts.paymentMethod) : 0;

  return {
    lines,
    unavailable,
    limited,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal,
    discount,
    coupon,
    shipping,
    codFee,
    total: round2(discounted + shipping + codFee),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
