import { CategoryGrid } from "@/components/category/CategoryGrid";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Category } from "@/types/category";

export function CategoryShowcase({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="categories-title" className="pb-24 sm:pb-32">
      <Container>
        <SectionHeading eyebrow="Shop by Category" title={<span id="categories-title">Everything Your Kitchen Reaches For</span>} intro="Six collections, one standard of care." />
        <div className="mt-12">
          <CategoryGrid categories={categories} />
        </div>
      </Container>
    </section>
  );
}
