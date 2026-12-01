import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqGroups } from "@/data/faqs";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about our products, sizes, orders, payments, shipping, returns and support.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqGroups
      .flatMap((g) => g.items)
      .filter((f) => !f.needsBusinessInput)
      .map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SectionHeading as="h1" eyebrow="Help" title="Frequently Asked Questions" />
      <div className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-2">
        {faqGroups.map((group) => (
          <section key={group.title} aria-labelledby={`faq-${group.title}`}>
            <h2 id={`faq-${group.title}`} className="eyebrow text-gold-deep">
              {group.title}
            </h2>
            <div className="mt-4 border-t border-forest/10">
              {group.items.map((f) => (
                <details key={f.question} className="group border-b border-forest/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-xl text-forest [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span aria-hidden className="text-gold-deep transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className={f.needsBusinessInput ? "pb-6 text-ink/45 italic" : "pb-6 leading-relaxed text-ink/75"}>{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
