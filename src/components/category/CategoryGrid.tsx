import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CategoryMedia } from "@/components/category/CategoryMedia";
import { ACCENTS } from "@/lib/catalog-utils";
import type { Category } from "@/types/category";
import { cn } from "@/lib/utils";

/** Visually distinct category tiles; the first two are larger on wide screens. */
export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
      {categories.map((c, i) => {
        const accent = ACCENTS[c.accent];
        return (
          <ScrollReveal as="li" key={c.id} delay={i * 0.06} className={cn(i < 2 ? "lg:col-span-3" : "lg:col-span-2")}>
            <Link href={`/shop/${c.id}`} className="group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden text-ivory sm:min-h-[400px]" style={{ backgroundColor: accent.bg }}>
              <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-[1.06]">
                <CategoryMedia category={c} sizes="(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="relative p-6 sm:p-7">
                <p className="eyebrow text-[0.6rem]" style={{ color: accent.ink }}>{String(i + 1).padStart(2, "0")} · {c.tagline}</p>
                <h3 className="mt-2 text-3xl sm:text-4xl">{c.name}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ivory/75">{c.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em]" style={{ color: accent.ink }}>
                  Explore <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </ScrollReveal>
        );
      })}
    </ul>
  );
}
