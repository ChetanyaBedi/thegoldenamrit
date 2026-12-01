import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryBanner } from "@/components/category/CategoryBanner";
import { HingEducation } from "@/components/home/HingEducation";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Container } from "@/components/ui/Container";
import { Loader } from "@/components/ui/Loader";
import { JsonLd, breadcrumbJsonLd } from "@/components/ui/JsonLd";
import { getCatalog } from "@/lib/catalog";
import { findCategory, productsInCategory } from "@/lib/catalog-utils";
import { getBestSellers } from "@/lib/storefront";

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.categories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category: id } = await params;
  const category = findCategory(await getCatalog(), id);
  if (!category) return { title: "Category not found" };
  return {
    title: category.seo.title ?? category.name,
    description: category.seo.description ?? category.description,
    alternates: { canonical: `/shop/${category.id}` },
    openGraph: { title: category.name, description: category.description, url: `/shop/${category.id}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  const { category: id } = await params;
  const catalog = await getCatalog();
  const category = findCategory(catalog, id);
  if (!category) notFound();
  const bestSellers = await getBestSellers();
  const count = productsInCategory(catalog, category.id).length;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: category.name, path: `/shop/${category.id}` }])} />
      <CategoryBanner category={category} productCount={count} />
      <Container className="pb-24 pt-6">
        <Suspense fallback={<Loader label="Loading products" className="py-32" />}>
          <ProductBrowser categoryId={category.id} bestSellers={bestSellers} />
        </Suspense>
        {category.story.length > 0 && (
          <section aria-label={`About ${category.name}`} className="mx-auto mt-24 max-w-3xl border-t border-forest/10 pt-14 text-center">
            <p className="eyebrow text-gold-deep">{category.tagline}</p>
            {category.story.map((p) => (
              <p key={p.slice(0, 24)} className="mt-5 font-display text-2xl leading-snug text-forest sm:text-[1.7rem]">{p}</p>
            ))}
          </section>
        )}
      </Container>
      {category.id === "hing" && <HingEducation />}
    </>
  );
}
