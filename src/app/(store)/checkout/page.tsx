import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Container } from "@/components/ui/Container";
import { Loader } from "@/components/ui/Loader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { availablePaymentMethods } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

/** Reads payment configuration at request time (never baked into the static build). */
async function CheckoutGate() {
  await connection();
  return <CheckoutForm methods={availablePaymentMethods()} />;
}

export default function CheckoutPage() {
  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <SectionHeading as="h1" eyebrow="Secure Checkout" title="Checkout" />
      <div className="mt-12">
        <Suspense fallback={<Loader label="Preparing checkout" className="py-32" />}>
          <CheckoutGate />
        </Suspense>
      </div>
    </Container>
  );
}
