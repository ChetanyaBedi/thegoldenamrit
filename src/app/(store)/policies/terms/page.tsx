import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/policies/terms" } };

export default function TermsPage() {
  return (
    <PolicyLayout title="Terms & Conditions">
      <p>
        These terms govern your use of the {siteConfig.name} website and any purchase you make from it. The website is
        operated by [registered business name and address].
      </p>
      <h2>Products and pricing</h2>
      <p>
        We make every effort to describe products and prices accurately. Prices are in Indian Rupees (INR). [State whether
        prices include GST.] We may correct errors and update prices at any time before an order is confirmed.
      </p>
      <h2>Orders</h2>
      <p>An order is confirmed only after payment has been successfully verified. We may decline or cancel an order, in which case any payment taken will be refunded.</p>
      <h2>Payments</h2>
      <p>Payments are processed securely by Razorpay. We do not store your card, UPI or bank details.</p>
      <h2>Product use</h2>
      <p>Please read the product label before use. Ingredient and allergen details are published on each product page as supplied on the verified label.</p>
      <h2>Governing law</h2>
      <p>[State governing law and jurisdiction.]</p>
      <h2>Contact</h2>
      <p>[Business contact details.]</p>
    </PolicyLayout>
  );
}
