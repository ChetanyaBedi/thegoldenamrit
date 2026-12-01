import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Recipe } from "@/data/recipes";

export function RecipeSection({ recipes }: { recipes: Recipe[] }) {
  if (recipes.length === 0) return null;
  return (
    <section aria-labelledby="recipes-title" className="bg-ivory-deep/60 py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="From Our Kitchen"
            title={<span id="recipes-title">Cooking &amp; Recipes</span>}
            intro="Everyday Indian dishes, each linked to the hing, spices and oils that make them."
          />
          <ButtonLink href="/recipes" variant="ghost" className="shrink-0 text-[0.75rem]">
            All recipes →
          </ButtonLink>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {recipes.slice(0, 4).map((r, i) => (
            <ScrollReveal as="li" key={r.slug} delay={i * 0.08}>
              <RecipeCard recipe={r} />
            </ScrollReveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
