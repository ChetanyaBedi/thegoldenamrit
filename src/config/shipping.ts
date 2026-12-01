/**
 * Shipping & payment-method rules (in rupees). PLACEHOLDER VALUES — confirm before launch.
 * The server applies these when pricing every order; the browser only displays them.
 */
export const shippingConfig = {
  /** Flat delivery fee per order */
  flatRate: 60,
  /** Orders whose subtotal AFTER discount reaches this ship free. `null` disables free shipping. */
  freeShippingThreshold: 499 as number | null,
  /** Extra fee charged for Cash on Delivery orders (only if COD is enabled via ENABLE_COD=true) */
  codFee: 40,
  /** COD is refused above this order total */
  codMaxOrder: 3000,
  /** True while the numbers above are placeholders — shows a notice to shoppers */
  isSample: true,
  deliveryEstimate: null as string | null,
};

/** Variants at or below this quantity show "Few left" and appear in the admin low-stock list. */
export const LOW_STOCK_THRESHOLD = 10;
