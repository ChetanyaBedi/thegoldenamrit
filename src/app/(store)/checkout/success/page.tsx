import type { Metadata } from "next";
import { OrderSuccess } from "@/components/checkout/OrderSuccess";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Order Placed",
  robots: { index: false },
};

export default function CheckoutSuccessPage() {
  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <OrderSuccess />
    </Container>
  );
}
