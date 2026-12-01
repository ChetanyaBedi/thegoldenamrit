import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = { title: "Return Policy", alternates: { canonical: "/policies/returns" } };

export default function ReturnsPage() {
  return (
    <PolicyLayout title="Return Policy">
      <p>
        Because hing is a food product, opened packs generally cannot be returned for hygiene reasons. [Confirm the exact
        policy below.]
      </p>
      <h2>Damaged, defective or incorrect items</h2>
      <p>[State the reporting window (e.g. within X days of delivery), what evidence is needed (photos of the pack and parcel), and how replacements or refunds are issued.]</p>
      <h2>Cancellations</h2>
      <p>[State whether and until when orders can be cancelled.]</p>
      <h2>Refunds</h2>
      <p>[State the refund method and typical timeline. Online payments are refunded to the original payment method via Razorpay.]</p>
      <h2>How to raise a request</h2>
      <p>[Provide the contact channel and the details customers should include, such as their order number.]</p>
    </PolicyLayout>
  );
}
