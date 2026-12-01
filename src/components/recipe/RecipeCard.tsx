import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DishArt } from "@/components/visuals/DishArt";
import type { Recipe } from "@/data/recipes";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const href = `/recipes/${recipe.slug}`;
  return (
    <article className="group flex h-full flex-col">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-parchment/70" aria-label={`View recipe: ${recipe.title}`}>
        <div className="absolute inset-0 p-6 transition-transform duration-[1200ms] ease-[var(--ease-luxe)] group-hover:rotate-[10deg] group-hover:scale-[1.04]">
          {recipe.image ? (
            <Image src={recipe.image.src} alt={recipe.image.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
          ) : (
            <DishArt recipe={recipe} />
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <p className="flex items-center gap-1.5 text-xs text-ink/55">
          <Clock aria-hidden className="h-3.5 w-3.5" /> approx. {recipe.approxMinutes} min · serves {recipe.serves}
        </p>
        <h3 className="mt-2 font-display text-[1.7rem] leading-tight text-forest">
          <Link href={href} className="hover:text-gold-deep">
            {recipe.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/65">{recipe.description}</p>
        <Link href={href} className="mt-auto pt-4 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep hover:text-forest">
          View Recipe →
        </Link>
      </div>
    </article>
  );
}
