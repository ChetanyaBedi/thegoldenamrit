import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product/ProductDetails";
import { ProductReviews } from "@/components/product/ProductReviews";
import { FrequentlyBoughtTogether, RecentlyViewed, RelatedProducts } from "@/components/product/RelatedProducts";
import { Container } from "@/components/ui/Container";
import { JsonLd, breadcrumbJsonLd } from "@/components/ui/JsonLd";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { activeVariants, availabilityOf, findCategory, findProduct } from "@/lib/catalog-utils";
import { isDatabaseConfigured } from "@/lib/db";
import { getProductReviews } from "@/lib/storefront";
import { absoluteUrl } from "@/lib/utils";

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(await getCatalog(), slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.seo.title ?? product.name,
    description: product.seo.description ?? product.shortDescription,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: `${product.name} · ${siteConfig.name}`, description: product.shortDescription, url: `/product/${product.slug}` },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = findProduct(catalog, slug);
  if (!product) notFound();
  const category = findCategory(catalog, product.categoryId);
  const reviews = await getProductReviews(product.slug);

  // Product structured data only for verified (non-sample) products, so search engines never see placeholder prices.
  const productLd = product.isSample
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.shortDescription,
        brand: { "@type": "Brand", name: siteConfig.name },
        category: category?.name,
        image: product.images.map((i) => absoluteUrl(i.src)),
        ...(reviews.length > 0 && {
          aggregateRating: { "@type": "AggregateRating", ratingValue: (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1), reviewCount: reviews.length },
        }),
        offers: activeVariants(product).map((v) => ({
          "@type": "Offer",
          sku: v.sku,
          name: v.label,
          price: v.price,
          priceCurrency: "INR",
          availability: availabilityOf(v) === "out_of_stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: absoluteUrl(`/product/${product.slug}`),
        })),
      };

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    ...(category ? [{ name: category.name, path: `/shop/${category.id}` }] : []),
    { name: product.name, path: `/product/${product.slug}` },
  ];

  return (
    <>
      {productLd && <JsonLd data={productLd} />}
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Container className="pb-20 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-[0.18em] text-ink/50">
          <ol className="flex flex-wrap gap-2">
            {crumbs.slice(0, -1).map((c) => (
              <li key={c.path}><Link href={c.path} className="hover:text-forest">{c.name}</Link> /</li>
            ))}
            <li aria-current="page" className="text-forest">{product.name}</li>
          </ol>
        </nav>
        <ProductDetails key={product.slug} product={product} />
      </Container>
      <FrequentlyBoughtTogether product={product} />
      <ProductReviews productSlug={product.slug} productName={product.name} reviews={reviews} canCollect={isDatabaseConfigured()} />
      <RelatedProducts product={product} />
      <RecentlyViewed exclude={product.slug} />
    </>
  );
}
