/** Primary navigation. "Shop" opens the mega-menu, built from the live category list. */
export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", mega: true },
  { label: "Our Story", href: "/about" },
  { label: "Recipes", href: "/recipes" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav = {
  brand: [
    { label: "Our Story", href: "/about" },
    { label: "Recipes", href: "/recipes" },
    { label: "Contact", href: "/contact" },
    { label: "FAQs", href: "/faq" },
  ],
  policies: [
    { label: "Privacy Policy", href: "/policies/privacy" },
    { label: "Shipping Policy", href: "/policies/shipping" },
    { label: "Return Policy", href: "/policies/returns" },
    { label: "Terms & Conditions", href: "/policies/terms" },
  ],
};
