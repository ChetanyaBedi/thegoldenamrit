import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <SectionHeading as="h1" eyebrow="Shopping Cart" title="Your Cart" />
      <div className="mt-12">
        <CartView />
      </div>
    </Container>
  );
}
