"use client";

import { AlertTriangle, Banknote, CreditCard, FlaskConical, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { CartSummary } from "@/components/cart/CartSummary";
import { CouponField } from "@/components/cart/CouponField";
import { shippingConfig } from "@/config/shipping";
import { useCatalog } from "@/context/CatalogContext";
import { priceCart } from "@/lib/pricing";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Loader } from "@/components/ui/Loader";
import { useCart } from "@/hooks/useCart";
import { checkoutFormSchema, INDIAN_STATES, type CheckoutFormValues } from "@/lib/validations";
import type { OrderConfirmation, PaymentMethod } from "@/types/order";
import { cn, formatPrice } from "@/lib/utils";

export const LAST_ORDER_KEY = "tga-last-order";

type FieldErrors = Partial<Record<keyof CheckoutFormValues, string>>;

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (resp: { error?: { description?: string } }) => void) => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="eyebrow text-[0.62rem] text-ink/65">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-brown">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = (error?: string) =>
  cn(
    "h-12 w-full border bg-ivory px-4 text-[0.95rem] text-ink transition-colors placeholder:text-ink/35 focus:border-gold focus:outline-none",
    error ? "border-brown/60" : "border-forest/20",
  );

const METHOD_INFO: Record<PaymentMethod, { title: string; body: string }> = {
  razorpay: { title: "Pay online with Razorpay", body: "UPI, cards, net banking and wallets, completed in Razorpay's secure window." },
  cod: { title: "Cash on Delivery", body: `Pay when your order arrives. A ₹${shippingConfig.codFee} COD fee applies, for orders up to ₹${shippingConfig.codMaxOrder}.` },
  test: { title: "Development test order: no payment will be taken", body: "Razorpay keys aren't configured, so this records a TEST order to exercise the flow. It is never treated as a paid order." },
};

export function CheckoutForm({ methods }: { methods: PaymentMethod[] }) {
  const router = useRouter();
  const catalog = useCatalog();
  const { lines, ready, clearCart, couponResult } = useCart();
  const [method, setMethod] = useState<PaymentMethod | null>(methods[0] ?? null);
  const cart = priceCart(lines, catalog, { coupon: couponResult, paymentMethod: method ?? undefined });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!ready) return <Loader label="Preparing checkout" className="py-32" />;

  if (cart.lines.length === 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-4xl text-forest">Your cart is empty</h2>
        <p className="mt-3 text-ink/60">Add something to your cart before checking out.</p>
        <ButtonLink href="/shop" className="mt-8">
          Explore Our Collection
        </ButtonLink>
      </div>
    );
  }

  const finish = (confirmation: OrderConfirmation) => {
    try {
      window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(confirmation));
    } catch {
      /* ignore */
    }
    clearCart();
    router.push("/checkout/success");
  };

  const applyServerErrors = (details: unknown) => {
    if (details && typeof details === "object" && !Array.isArray(details)) {
      const next: FieldErrors = {};
      for (const [k, v] of Object.entries(details as Record<string, string[]>)) {
        if (Array.isArray(v) && v[0]) next[k as keyof CheckoutFormValues] = v[0];
      }
      setErrors(next);
    }
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = checkoutFormSchema.safeParse(values);
    if (!parsed.success) {
      const fe = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
      const next: FieldErrors = {};
      for (const [k, v] of Object.entries(fe)) if (v?.[0]) next[k as keyof CheckoutFormValues] = v[0];
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) document.getElementById(`co-${first}`)?.focus();
      return;
    }
    setErrors({});
    if (!method) return;
    const payload = { customer: parsed.data, items: lines, paymentMethod: method, couponCode: couponResult?.ok ? couponResult.code : null };
    setSubmitting(true);

    try {
      if (method === "test" || method === "cod") {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          applyServerErrors(data.details);
          throw new Error(data.error ?? "We couldn't place your order.");
        }
        // falls through to finish()
        finish(data.confirmation as OrderConfirmation);
        return;
      }

      // Live Razorpay flow
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const order = await res.json().catch(() => ({}));
      if (!res.ok) {
        applyServerErrors(order.details);
        throw new Error(order.error ?? "We couldn't start the payment.");
      }
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) throw new Error("The payment window couldn't load. Please check your connection and try again.");

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: order.businessName,
        description: `Order ${order.orderNumber}`,
        order_id: order.razorpayOrderId,
        prefill: order.prefill,
        theme: { color: "#183B2B" },
        handler: async (resp: RazorpayResponse) => {
          try {
            const vr = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: order.orderId, ...resp }),
            });
            const v = await vr.json().catch(() => ({}));
            if (!vr.ok || !v.verified) throw new Error(v.error ?? "Payment verification failed.");
            finish(v.confirmation as OrderConfirmation);
          } catch (err) {
            setFormError(
              `${err instanceof Error ? err.message : "Payment verification failed."} Your order reference is ${order.orderNumber}.`,
            );
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setFormError("Payment was cancelled. Your cart is still saved — you can try again whenever you're ready.");
            setSubmitting(false);
          },
        },
      });
      rzp.on("payment.failed", (resp) => {
        setFormError(resp.error?.description ?? "The payment failed. No order was confirmed. Please try again.");
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  const disabled = !method || submitting;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-12">
        <fieldset>
          <legend className="font-display text-3xl text-forest">Contact details</legend>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field id="co-name" label="Full name" error={errors.name} className="sm:col-span-2">
              <input id="co-name" name="name" autoComplete="name" className={inputCls(errors.name)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "co-name-error" : undefined} />
            </Field>
            <Field id="co-email" label="Email" error={errors.email}>
              <input id="co-email" name="email" type="email" autoComplete="email" className={inputCls(errors.email)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "co-email-error" : undefined} />
            </Field>
            <Field id="co-phone" label="Mobile number" error={errors.phone}>
              <input id="co-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" className={inputCls(errors.phone)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "co-phone-error" : undefined} />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-3xl text-forest">Delivery address</legend>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field id="co-address" label="Address" error={errors.address} className="sm:col-span-2">
              <textarea id="co-address" name="address" rows={3} autoComplete="street-address" placeholder="House / flat, street, area, landmark" className={cn(inputCls(errors.address), "h-auto py-3")} aria-invalid={!!errors.address} aria-describedby={errors.address ? "co-address-error" : undefined} />
            </Field>
            <Field id="co-city" label="City" error={errors.city}>
              <input id="co-city" name="city" autoComplete="address-level2" className={inputCls(errors.city)} aria-invalid={!!errors.city} aria-describedby={errors.city ? "co-city-error" : undefined} />
            </Field>
            <Field id="co-state" label="State" error={errors.state}>
              <select id="co-state" name="state" defaultValue="" autoComplete="address-level1" className={inputCls(errors.state)} aria-invalid={!!errors.state} aria-describedby={errors.state ? "co-state-error" : undefined}>
                <option value="" disabled>
                  Select state
                </option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="co-pincode" label="PIN code" error={errors.pincode}>
              <input id="co-pincode" name="pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" className={inputCls(errors.pincode)} aria-invalid={!!errors.pincode} aria-describedby={errors.pincode ? "co-pincode-error" : undefined} />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-3xl text-forest">Order notes <span className="text-lg text-ink/40">(optional)</span></legend>
          <div className="mt-6">
            <Field id="co-notes" label="Anything we should know?" error={errors.notes}>
              <textarea id="co-notes" name="notes" rows={3} maxLength={500} placeholder="Delivery instructions, gift message…" className={cn(inputCls(errors.notes), "h-auto py-3")} aria-invalid={!!errors.notes} aria-describedby={errors.notes ? "co-notes-error" : undefined} />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-3xl text-forest">Payment</legend>
          {methods.length > 0 ? (
            <div role="radiogroup" aria-label="Payment method" className="mt-6 space-y-3">
              {methods.map((m) => {
                const Icon = m === "razorpay" ? CreditCard : m === "cod" ? Banknote : FlaskConical;
                const selected = method === m;
                return (
                  <label
                    key={m}
                    className={cn(
                      "flex cursor-pointer items-start gap-4 border p-5 transition-colors",
                      m === "test" ? "border-2 border-dashed border-brown/50 bg-parchment/60" : selected ? "border-forest bg-forest/[0.03]" : "border-forest/15 hover:border-forest/40",
                    )}
                  >
                    <input type="radio" name="paymentMethod" value={m} checked={selected} onChange={() => setMethod(m)} className="mt-1 h-4 w-4 accent-[#183B2B]" />
                    <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", m === "test" ? "text-brown" : "text-forest")} />
                    <span>
                      <span className={cn("block font-semibold", m === "test" ? "text-brown" : "text-forest")}>{METHOD_INFO[m].title}</span>
                      <span className={cn("mt-1 block text-sm", m === "test" ? "text-brown/80" : "text-ink/65")}>{METHOD_INFO[m].body}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 flex items-start gap-4 border border-brown/40 bg-parchment/60 p-5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brown" />
              <div>
                <p className="font-semibold text-brown">Online checkout isn&apos;t open yet</p>
                <p className="mt-1 text-sm text-brown/80">
                  We&apos;re still setting up payments. Your cart is saved. Please check back soon or{" "}
                  <Link href="/contact" className="underline">contact us</Link>.
                </p>
              </div>
            </div>
          )}
        </fieldset>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <CartSummary cart={cart} before={<CouponField />}>
          <ul className="mb-6 space-y-2 border-b border-forest/10 pb-6 text-sm">
            {cart.lines.map((l) => (
              <li key={`${l.productSlug}-${l.variantId}`} className="flex justify-between gap-3">
                <span className="text-ink/75">
                  {l.product.name} · {l.variant.label} × {l.quantity}
                </span>
                <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          {formError && (
            <p role="alert" className="mb-4 border border-brown/30 bg-brown/5 p-3 text-sm text-brown">
              {formError}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={disabled}>
            <Lock className="h-4 w-4" />
            {submitting ? "Processing…" : method === "test" ? "Place Test Order" : method === "cod" ? "Place Order (Pay on Delivery)" : method === "razorpay" ? "Pay Securely" : "Checkout Unavailable"}
          </Button>
          <p className="mt-3 text-center text-xs text-ink/50">
            By placing an order you agree to our{" "}
            <Link href="/policies/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/returns" className="underline">
              Return Policy
            </Link>
            .
          </p>
        </CartSummary>
      </div>
    </form>
  );
}
