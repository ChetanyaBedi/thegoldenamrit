"use client";

import { CheckCircle2, FlaskConical, MessageCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { LAST_ORDER_KEY } from "@/components/checkout/CheckoutForm";
import { ButtonLink } from "@/components/ui/Button";
import { useStoreData } from "@/context/CatalogContext";
import { Loader } from "@/components/ui/Loader";
import type { OrderConfirmation } from "@/types/order";
import { formatPaise, whatsappLink } from "@/lib/utils";

const subscribe = () => () => {};
const readSnapshot = () => {
  try {
    return window.sessionStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
};

/** Shows the confirmation returned by the server for the order just placed in this tab. */
export function OrderSuccess() {
  const { settings } = useStoreData();
  // `undefined` on the server, the stored JSON (or null) in the browser.
  const raw = useSyncExternalStore(subscribe, readSnapshot, () => undefined);
  if (raw === undefined) return <Loader label="Loading your order" className="py-32" />;

  let order: OrderConfirmation | null = null;
  try {
    order = raw ? (JSON.parse(raw) as OrderConfirmation) : null;
  } catch {
    order = null;
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-4xl text-forest">No recent order found</h1>
        <p className="mt-3 text-ink/60">If you just placed an order, please check your email or contact us with your details.</p>
        <ButtonLink href="/shop" className="mt-8">
          Continue Shopping
        </ButtonLink>
      </div>
    );
  }

  const isTest = order.paymentMethod === "test";
  const isCod = order.paymentMethod === "cod";
  const paid = order.paymentStatus === "paid";
  const support = whatsappLink(settings.contact.whatsapp, `Hello, I need help with my order ${order.orderNumber}.`);

  return (
    <div className="mx-auto max-w-2xl text-center">
      {isTest ? (
        <FlaskConical className="mx-auto h-14 w-14 text-brown" strokeWidth={1.3} />
      ) : (
        <CheckCircle2 className="mx-auto h-14 w-14 text-gold" strokeWidth={1.3} />
      )}
      <p className="eyebrow mt-6 text-gold-deep">{isTest ? "Test order recorded" : paid ? "Payment verified" : isCod ? "Cash on Delivery" : "Order received"}</p>
      <h1 className="mt-3 text-5xl text-forest">{isTest ? "Test order placed" : "Thank you for your order"}</h1>
      {isTest && (
        <p className="mx-auto mt-5 max-w-lg border-2 border-dashed border-brown/50 bg-parchment/60 p-4 text-sm text-brown">
          This was a <strong>development test order</strong>. No payment was taken and nothing will be shipped.
        </p>
      )}
      <dl className="mt-10 grid grid-cols-2 gap-px border border-forest/10 bg-forest/10 text-left text-sm">
        {[
          ["Order number", order.orderNumber],
          ["Total", formatPaise(order.totalPaise)],
          ["Payment status", order.paymentStatus.replace(/_/g, " ")],
          ["Order status", order.orderStatus.replace(/_/g, " ")],
        ].map(([k, v]) => (
          <div key={k} className="bg-ivory p-4">
            <dt className="eyebrow text-[0.6rem] text-ink/55">{k}</dt>
            <dd className="mt-1 font-semibold capitalize text-forest">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 space-y-2 text-left text-sm text-ink/70">
        {order.items.map((i) => (
          <li key={`${i.productName}-${i.variantLabel}`} className="flex justify-between border-b border-forest/10 pb-2">
            <span>
              {i.productName} · {i.variantLabel} × {i.quantity}
            </span>
            <span className="tabular-nums">{formatPaise(i.lineTotalPaise)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1 text-right text-sm text-ink/70">
        {order.discountPaise > 0 && <div>Discount: −{formatPaise(order.discountPaise)}</div>}
        <div>Shipping: {order.shippingPaise ? formatPaise(order.shippingPaise) : "Free"}</div>
        {order.codFeePaise > 0 && <div>COD fee: {formatPaise(order.codFeePaise)}</div>}
      </dl>
      {isCod && <p className="mt-6 text-sm text-ink/70">Please keep {formatPaise(order.totalPaise)} ready to pay when your order is delivered.</p>}
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/shop" size="lg">Continue Shopping</ButtonLink>
        {support && !isTest && (
          <a href={support} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2 px-4 text-sm text-forest hover:text-gold-deep">
            <MessageCircle className="h-4 w-4" /> Order support on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
