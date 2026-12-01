import { Clock, Sparkles, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { DishArt } from "@/components/visuals/DishArt";
import { ProductCard } from "@/components/product/ProductCard";
import { getCatalog } from "@/lib/catalog";
import { findProduct } from "@/lib/catalog-utils";
import type { Product } from "@/types/product";
import { siteConfig } from "@/config/site";
import { getRecipe, getRecipes } from "@/lib/recipes";
import { absoluteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const recipes = await getRecipes();
  // At least one param is required to prerender; recipes added later render on demand.
  return recipes.length ? recipes.map((r) => ({ slug: r.slug })) : [{ slug: "dal-tadka" }];
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) return { title: "Recipe not found" };
  return {
    title: `${recipe.title} Recipe`,
    description: recipe.description,
    alternates: { canonical: `/recipes/${recipe.slug}` },
  };
}

export default async function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) notFound();
  const catalog = await getCatalog();
  const used = recipe.products.map((s) => findProduct(catalog, s)).filter((p): p is Product => Boolean(p));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    author: { "@type": "Organization", name: siteConfig.name },
    recipeYield: `Serves ${recipe.serves}`,
    totalTime: `PT${recipe.approxMinutes}M`,
    recipeCuisine: "Indian",
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map((text) => ({ "@type": "HowToStep", text })),
    url: absoluteUrl(`/recipes/${recipe.slug}`),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="pb-24 pt-10 sm:pt-14">
        <Link href="/recipes" className="eyebrow text-gold-deep hover:text-forest">
          ← All recipes
        </Link>
        <div className="mt-8 grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="text-5xl leading-[1.02] text-forest sm:text-7xl">{recipe.title}</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/70">{recipe.description}</p>
            <dl className="mt-8 flex flex-wrap gap-8 text-sm">
              <div className="flex items-center gap-2">
                <Clock aria-hidden className="h-4 w-4 text-gold-deep" />
                <dt className="sr-only">Time</dt>
                <dd>approx. {recipe.approxMinutes} min</dd>
              </div>
              <div className="flex items-center gap-2">
                <Users aria-hidden className="h-4 w-4 text-gold-deep" />
                <dt className="sr-only">Serves</dt>
                <dd>Serves {recipe.serves}</dd>
              </div>
            </dl>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-lg">
            {recipe.image ? (
              <Image src={recipe.image.src} alt={recipe.image.alt} fill priority sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
            ) : (
              <DishArt recipe={recipe} />
            )}
          </div>
        </div>

        <aside className="mt-14 flex items-start gap-4 border-l-2 border-gold bg-gold/10 p-6 sm:p-8">
          <Sparkles aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold-deep" />
          <div>
            <p className="eyebrow text-gold-deep">The hing moment</p>
            <p className="mt-2 font-display text-2xl leading-snug text-forest">{recipe.hingTip}</p>
          </div>
        </aside>

        <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.6fr]">
          <section aria-labelledby="ingredients-title">
            <h2 id="ingredients-title" className="text-3xl text-forest">Ingredients</h2>
            <ul className="mt-6 divide-y divide-forest/10 border-y border-forest/10">
              {recipe.ingredients.map((i) => (
                <li key={i} className="py-3 text-[0.95rem] text-ink/80">
                  {i}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="method-title">
            <h2 id="method-title" className="text-3xl text-forest">Method</h2>
            <ol className="mt-6 space-y-8">
              {recipe.steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="font-display text-4xl italic leading-none text-gold">{i + 1}</span>
                  <p className="leading-relaxed text-ink/80">{s}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {used.length > 0 && (
          <section aria-labelledby="cook-with-title" className="mt-20 border-t border-forest/10 pt-14">
            <p className="eyebrow text-gold-deep">From our kitchen to yours</p>
            <h2 id="cook-with-title" className="mt-3 text-4xl text-forest">Cook it with</h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
              {used.map((p) => (
                <li key={p.slug}><ProductCard product={p} compact /></li>
              ))}
            </ul>
          </section>
        )}
        <div className="mt-20 flex flex-col items-start gap-5 border-t border-forest/10 pt-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-3xl text-forest">Stock your kitchen</p>
          <ButtonLink href="/shop" size="lg">
            Shop the Collection
          </ButtonLink>
        </div>
      </Container>
    </article>
  );
}
