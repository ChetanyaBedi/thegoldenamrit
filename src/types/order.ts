export type PaymentMethod = "razorpay" | "cod" | "test";

export type PaymentStatus =
  | "created" // order recorded, online payment not yet completed
  | "paid" // Razorpay payment verified on the server
  | "failed"
  | "cod_pending" // cash to be collected on delivery
  | "cod_collected"
  | "refunded"
  | "test_no_payment"; // development/test checkout — no money moved

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "test";

export const ORDER_STATUSES: OrderStatus[] = [
  "pending_payment", "confirmed", "processing", "shipped", "delivered", "cancelled", "test",
];

/** Immutable snapshot of what was bought — never re-derived from the live catalogue. */
export interface OrderItem {
  productId: string | null;
  productSlug: string;
  productName: string;
  sku: string;
  variantId: string;
  variantLabel: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface ShippingAddress {
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Fulfilment {
  courier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  note: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customer: CustomerDetails;
  shippingAddress: ShippingAddress;
  notes: string | null;
  items: OrderItem[];
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  couponCode: string | null;
  currency: "INR";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  /** True once stock has been deducted and coupon usage recorded (idempotency guard) */
  committed: boolean;
  fulfilment: Fulfilment;
  createdAt: string;
  updatedAt: string;
}

/** The subset of an order that is safe to return to the browser. */
export interface OrderConfirmation {
  orderNumber: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  totalPaise: number;
  items: Pick<OrderItem, "productName" | "variantLabel" | "quantity" | "lineTotalPaise">[];
  createdAt: string;
}
