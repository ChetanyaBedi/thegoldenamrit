import type { Metadata } from "next";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getRecipes } from "@/lib/recipes";

export const metadata: Metadata = {
  title: "Recipes",
  description: "Classic Indian recipes with the hing, spices and oils that make them: dal tadka, chole, rajma, kadhi, jeera rice and more.",
  alternates: { canonical: "/recipes" },
};

export default async function RecipesPage() {
  const recipes = await getRecipes();
  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <SectionHeading
        as="h1"
        eyebrow="From Our Kitchen"
        title="Cooking & Recipes"
        intro="Everyday Indian dishes, each with the ingredients from our kitchen that bring them to life."
      />
      {recipes.length === 0 && <p className="mt-14 text-ink/60">New recipes are on their way. Please check back soon.</p>}
      <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {recipes.map((r, i) => (
          <ScrollReveal as="li" key={r.slug} delay={i * 0.06}>
            <RecipeCard recipe={r} />
          </ScrollReveal>
        ))}
      </ul>
    </Container>
  );
}
