import Link from "next/link";
import { CategoryMedia } from "@/components/category/CategoryMedia";
import { Container } from "@/components/ui/Container";
import { ACCENTS } from "@/lib/catalog-utils";
import type { Category } from "@/types/category";

/** Category hero: breadcrumbs, name, tagline, editorial copy and artwork in the category's accent. */
export function CategoryBanner({ category, productCount }: { category: Category; productCount: number }) {
  const accent = ACCENTS[category.accent];
  return (
    <section className="grain relative overflow-hidden text-ivory" style={{ backgroundColor: accent.bg }}>
      <Container className="relative z-[2] grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <nav aria-label="Breadcrumb" className="text-[0.66rem] uppercase tracking-[0.2em] text-ivory/60">
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="hover:text-ivory">Home</Link> /</li>
              <li><Link href="/shop" className="hover:text-ivory">Shop</Link> /</li>
              <li aria-current="page" style={{ color: accent.ink }}>{category.name}</li>
            </ol>
          </nav>
          <p className="eyebrow mt-8" style={{ color: accent.ink }}>{category.tagline}</p>
          <h1 className="mt-3 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">{category.name}</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ivory/75">{category.description}</p>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-ivory/50">{productCount} {productCount === 1 ? "product" : "products"}</p>
        </div>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden shadow-2xl ring-1 ring-ivory/10">
          <CategoryMedia category={category} priority sizes="(min-width:768px) 45vw, 100vw" />
        </div>
      </Container>
    </section>
  );
}
