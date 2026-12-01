export interface Faq {
  question: string;
  answer: string;
  /** True when the answer depends on business details not yet confirmed. */
  needsBusinessInput?: boolean;
}

export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Products",
    items: [
      { question: "How much hing should I use?", answer: "Less than you might think. A small pinch of compounded hing is usually enough for a family pot of dal. Raw hing is much stronger, so start with a piece about the size of a grain of rice." },
      { question: "What's the difference between compounded and raw hing?", answer: "Raw hing is the unblended resin and is very concentrated. Compounded hing blends the resin with an edible base, so it is milder per pinch and easier to measure." },
      { question: "Where can I find ingredients and allergen information?", answer: "On each product page, under \"Ingredients & label information\". We list these exactly as printed on the verified product label. Some compounded hing uses wheat flour as a base, so please check the label if you avoid gluten." },
      { question: "How should I store spices and oils?", answer: "Keep spices in airtight containers away from heat, steam and sunlight, and always use a dry spoon. Store oils in a cool, dark place with the cap tightly closed." },
    ],
  },
  {
    title: "Sizes & variants",
    items: [
      { question: "Why are some products sold in grams and others in millilitres?", answer: "Spices and hing are sold by weight (g/kg); cooking oils are sold by volume (ml/L); combos and gift boxes are sold per pack." },
      { question: "Can I change the size after adding to cart?", answer: "Yes. Open your cart and choose a different size from the drop-down on any item. The price updates immediately." },
      { question: "A size shows \"Out of stock\". Will it come back?", answer: "Stock is updated regularly. You can message us on WhatsApp to ask about a restock.", needsBusinessInput: false },
    ],
  },
  {
    title: "Orders & payments",
    items: [
      { question: "Which payment methods do you accept?", answer: "Online payments are processed securely by Razorpay, which supports UPI, cards, net banking and wallets. Cash on Delivery is offered only where it is shown at checkout." },
      { question: "How do I use a coupon code?", answer: "Enter it in the coupon box in your cart or at checkout. Codes are checked on our server, and conditions such as minimum order value or eligible products are shown if a code can't be applied." },
      { question: "My payment went through but I didn't see a confirmation.", answer: "Please don't pay again. Contact us with your order number or the email you used; we can check the payment status on our side." },
    ],
  },
  {
    title: "Shipping & returns",
    items: [
      { question: "Where do you deliver?", answer: "[To be confirmed: delivery regions and serviceable PIN codes.]", needsBusinessInput: true },
      { question: "How long does delivery take?", answer: "[To be confirmed: typical dispatch and delivery timelines.]", needsBusinessInput: true },
      { question: "Can I return an order?", answer: "Please see our Return Policy. [To be confirmed: return eligibility for food products.]", needsBusinessInput: true },
    ],
  },
  {
    title: "Customer support",
    items: [
      { question: "How can I reach you?", answer: "Through the Contact page, by email, or on WhatsApp for product questions, order support and general enquiries." },
      { question: "Can I order in bulk or for gifting?", answer: "Our combos and gift boxes are a good start. For larger or custom orders, please get in touch through the Contact page." },
    ],
  },
];
