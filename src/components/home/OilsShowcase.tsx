import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ProductImage } from "@/components/product/ProductImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CategoryArt } from "@/components/visuals/CategoryArt";
import { defaultVariant, lowestPrice } from "@/lib/catalog-utils";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";

const REGIONS: Record<string, string> = { mustard: "East & North", groundnut: "West & Deccan", sesame: "South", coconut: "Kerala & the coast" };

/** "Tradition in Every Drop." — no processing or health claims, only what each oil is and where it's cooked. */
export function OilsShowcase({ category, products }: { category: Category | undefined; products: Product[] }) {
  if (!category || products.length === 0) return null;
  return (
    <section aria-labelledby="oils-title" className="grain relative overflow-hidden bg-[#2A1A06] text-ivory">
      <div aria-hidden className="absolute inset-0 opacity-50">
        <CategoryArt art="oils" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#1A1004] via-[#1A1004]/85 to-[#1A1004]/40" />
      <Container className="relative z-[2] py-24 sm:py-32">
        <ScrollReveal className="max-w-xl">
          <p className="eyebrow text-[#F2CB78]">Traditional Cooking Oils</p>
          <h2 id="oils-title" className="mt-4 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
            Tradition in <em className="text-[#F2CB78]">Every Drop.</em>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ivory/75">{category.story[0] ?? category.description}</p>
        </ScrollReveal>
        <ul className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.slice(0, 4).map((p, i) => (
            <ScrollReveal as="li" key={p.slug} delay={i * 0.08}>
              <Link href={`/product/${p.slug}`} className="group block border border-ivory/10 bg-ivory/[0.04] p-4 backdrop-blur-sm transition-colors hover:border-[#F2CB78]/50">
                <div className="aspect-[4/5] transition-transform duration-700 group-hover:-translate-y-1">
                  <ProductImage product={p} variant={defaultVariant(p)} idSuffix="-oil" />
                </div>
                <p className="eyebrow mt-3 text-[0.58rem] text-[#F2CB78]/80">{REGIONS[p.subcategoryId ?? ""] ?? category.shortName}</p>
                <p className="mt-1 font-display text-2xl">{p.name}</p>
                <p className="text-sm text-ivory/60">From {formatPrice(lowestPrice(p))}</p>
              </Link>
            </ScrollReveal>
          ))}
        </ul>
        <ButtonLink href={`/shop/${category.id}`} variant="outline-light" className="mt-12">
          Explore Cooking Oils
        </ButtonLink>
      </Container>
    </section>
  );
}
