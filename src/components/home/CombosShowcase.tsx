import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Product } from "@/types/product";

/** Curated combos and gift boxes — only what has been configured in the catalogue. */
export function CombosShowcase({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="combos-title" className="bg-parchment/50 py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Signature Collections"
            title={<span id="combos-title">Better Together</span>}
            intro="Ingredients that meet in the same dishes, paired for your kitchen or packed for someone else's."
          />
          <ButtonLink href="/shop/combos" variant="ghost" className="shrink-0 text-[0.75rem]">All combos & gift boxes →</ButtonLink>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
          {products.slice(0, 4).map((p, i) => (
            <ScrollReveal as="li" key={p.slug} delay={i * 0.08}>
              <ProductCard product={p} compact />
            </ScrollReveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
