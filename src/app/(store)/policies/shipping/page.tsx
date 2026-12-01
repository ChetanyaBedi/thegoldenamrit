import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { shippingConfig } from "@/config/shipping";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Shipping Policy", alternates: { canonical: "/policies/shipping" } };

export default function ShippingPage() {
  const s = shippingConfig;
  return (
    <PolicyLayout title="Shipping Policy">
      <h2>Shipping charges</h2>
      <p>
        A flat shipping fee of {formatPrice(s.flatRate)} applies to each order
        {s.freeShippingThreshold !== null && <>, and orders of {formatPrice(s.freeShippingThreshold)} or more ship free</>}.
        {s.isSample && " [These amounts are placeholders — confirm before launch.]"}
      </p>
      <h2>Cash on Delivery</h2>
      <p>Where Cash on Delivery is offered at checkout, a fee of {formatPrice(s.codFee)} applies and COD is limited to orders up to {formatPrice(s.codMaxOrder)}. [Confirm or remove if COD is not offered.]</p>
      <h2>Delivery areas</h2>
      <p>[List the regions / PIN codes served, and any areas excluded.]</p>
      <h2>Dispatch and delivery times</h2>
      <p>{s.deliveryEstimate ?? "[State typical dispatch time and expected delivery window.]"}</p>
      <h2>Tracking</h2>
      <p>[Explain how customers receive tracking details, e.g. by email or SMS once the order ships.]</p>
      <h2>Delays and damaged parcels</h2>
      <p>[Explain what customers should do if a parcel is delayed, lost or arrives damaged.]</p>
    </PolicyLayout>
  );
}
