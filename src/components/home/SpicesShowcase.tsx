import Link from "next/link";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ProductImage } from "@/components/product/ProductImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CategoryArt } from "@/components/visuals/CategoryArt";
import { defaultVariant, lowestPrice } from "@/lib/catalog-utils";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";

/** "Bring Every Flavour to Life." — an editorial spread of ground spices, masalas and whole spices. */
export function SpicesShowcase({ spices, wholeSpices, products }: { spices: Category | undefined; wholeSpices: Category | undefined; products: Product[] }) {
  if (!spices || products.length === 0) return null;
  const [lead, ...rest] = products;
  return (
    <section aria-labelledby="spices-title" className="py-24 sm:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <ScrollReveal className="relative min-h-[420px] overflow-hidden">
            <CategoryArt art="spices" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A]/85 to-transparent" />
            <div className="absolute bottom-0 p-8 text-ivory">
              <p className="eyebrow text-[0.62rem] text-[#F0C9A6]">Spices & Masalas</p>
              <p className="mt-2 max-w-md font-display text-2xl leading-snug">{spices.story[0]}</p>
            </div>
          </ScrollReveal>
          <div className="flex flex-col">
            <ScrollReveal>
              <p className="eyebrow text-[#9A4A2A]">Our Heritage</p>
              <h2 id="spices-title" className="mt-4 text-5xl leading-[1.02] text-forest sm:text-6xl">
                Bring Every Flavour <em className="text-[#9A4A2A]">to Life.</em>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-ink/70">{spices.story[1] ?? spices.description}</p>
            </ScrollReveal>
            {lead && (
              <ScrollReveal delay={0.1} className="mt-8">
                <Link href={`/product/${lead.slug}`} className="group flex items-center gap-5 border border-forest/10 bg-ivory-deep/50 p-4 transition-colors hover:border-gold/60">
                  <div className="h-28 w-24 shrink-0"><ProductImage product={lead} variant={defaultVariant(lead)} idSuffix="-sp" sizes="96px" /></div>
                  <div>
                    <p className="eyebrow text-[0.58rem] text-gold-deep">Featured</p>
                    <p className="font-display text-2xl text-forest">{lead.name}</p>
                    <p className="text-sm text-ink/60">{lead.tagline} · from {formatPrice(lowestPrice(lead))}</p>
                  </div>
                </Link>
              </ScrollReveal>
            )}
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {rest.slice(0, 3).map((p, i) => (
                <ScrollReveal as="li" key={p.slug} delay={0.15 + i * 0.05}>
                  <Link href={`/product/${p.slug}`} className="group block">
                    <div className="aspect-square bg-parchment/60 p-2 transition-transform duration-500 group-hover:-translate-y-1">
                      <ProductImage product={p} variant={defaultVariant(p)} idSuffix="-sp" sizes="160px" />
                    </div>
                    <p className="mt-2 text-sm leading-tight text-forest">{p.name}</p>
                  </Link>
                </ScrollReveal>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href={`/shop/${spices.id}`} variant="secondary">Shop Spices & Masalas</ButtonLink>
              {wholeSpices && <ButtonLink href={`/shop/${wholeSpices.id}`} variant="ghost" className="text-[0.72rem]">Whole spices →</ButtonLink>}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
