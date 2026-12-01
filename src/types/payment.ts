export type PaymentRecordStatus = "created" | "authorized" | "captured" | "failed" | "refunded";

export interface PaymentRecord {
  id: string;
  orderId: string;
  provider: "razorpay" | "cod";
  providerOrderId: string | null;
  providerPaymentId: string | null;
  amountPaise: number;
  status: PaymentRecordStatus;
  source: "checkout" | "webhook" | "admin";
  createdAt: string;
}

export type CouponType = "percent" | "fixed";

export interface Coupon {
  code: string;
  description: string | null;
  type: CouponType;
  /** Percent (e.g. 10) or rupees (e.g. 100) */
  value: number;
  /** Cap for percentage coupons, in rupees */
  maxDiscount: number | null;
  /** Minimum cart subtotal in rupees */
  minOrder: number | null;
  /** Empty arrays mean "whole cart" */
  categoryIds: string[];
  productSlugs: string[];
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  usedCount: number;
  active: boolean;
}

export interface Review {
  id: string;
  productSlug: string;
  customerName: string;
  rating: number;
  title: string | null;
  body: string;
  status: "pending" | "approved" | "rejected";
  verifiedPurchase: boolean;
  createdAt: string;
}
