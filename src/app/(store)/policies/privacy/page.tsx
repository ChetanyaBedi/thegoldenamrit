import type { Metadata } from "next";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/policies/privacy" } };

export default function PrivacyPage() {
  return (
    <PolicyLayout title="Privacy Policy">
      <p>
        This policy explains how [registered business name] (&ldquo;{siteConfig.name}&rdquo;, &ldquo;we&rdquo;)
        collects, uses and protects your personal information when you visit our website or place an order.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Contact details you provide at checkout: name, email address and mobile number.</li>
        <li>Delivery details: address, city, state and PIN code.</li>
        <li>Order details: products, quantities and amounts.</li>
        <li>Payment status information returned by our payment partner. We do not store card, UPI or bank details.</li>
        <li>Your email address, if you subscribe to our newsletter.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To process, deliver and support your orders.</li>
        <li>To send order updates and respond to your enquiries.</li>
        <li>To send newsletters, only if you have subscribed. You can unsubscribe at any time.</li>
      </ul>
      <h2>Payments</h2>
      <p>Online payments are processed by Razorpay. Your payment details are handled by Razorpay under its own privacy policy.</p>
      <h2>Cookies and local storage</h2>
      <p>We store your shopping cart and recently viewed products in your browser&apos;s local storage so they are kept between visits. Signing in to the admin area sets a secure session cookie. [List any analytics tools, if used.]</p>
      <h2>Data retention and your rights</h2>
      <p>[Describe how long order data is kept, and how customers can request access, correction or deletion of their data.]</p>
      <h2>Contact</h2>
      <p>For privacy questions, contact us at [privacy contact email].</p>
    </PolicyLayout>
  );
}
