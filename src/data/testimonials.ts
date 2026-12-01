/**
 * SAMPLE TESTIMONIALS — NOT REAL CUSTOMERS.
 * These exist only to preview the layout. They are labelled "Sample" in the UI
 * while `siteConfig.content.testimonialsAreSample` is true.
 * Replace with genuine, consented customer reviews before launch, or set
 * `testimonialsAreSample` to false only once every entry here is real.
 */

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  context: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "sample-1",
    quote:
      "The moment it hit the ghee, the whole kitchen smelled like my grandmother's dal. A tiny pinch was all I needed.",
    author: "Sample customer",
    context: "Placeholder review",
  },
  {
    id: "sample-2",
    quote:
      "Beautiful packaging, and the aroma is noticeably deeper than what I was using before. It has become my everyday hing.",
    author: "Sample customer",
    context: "Placeholder review",
  },
  {
    id: "sample-3",
    quote:
      "I cook without onion and garlic on some days — this is what gives my sabzi that savoury depth.",
    author: "Sample customer",
    context: "Placeholder review",
  },
];
