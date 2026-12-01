import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";
import type { Product } from "@/types/product";

export function FeaturedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="featured-title" className="bg-ivory-deep/60 py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Featured"
            title={<span id="featured-title">Kitchen Favourites</span>}
            intro="A selection from across the collection, from our flagship hing to the oils and spices that share its shelf."
          />
          <ButtonLink href="/shop" variant="ghost" className="shrink-0 text-[0.75rem]">
            View all products →
          </ButtonLink>
        </div>
        {siteConfig.content.catalogueIsSample && (
          <SampleNotice className="mt-8 max-w-2xl">
            Preview catalogue: product names, sizes, prices and stock shown here are sample data and will be replaced with confirmed
            product details before launch.
          </SampleNotice>
        )}
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p, i) => (
            <ScrollReveal as="li" key={p.slug} delay={(i % 4) * 0.08}>
              <ProductCard product={p} compact />
            </ScrollReveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
