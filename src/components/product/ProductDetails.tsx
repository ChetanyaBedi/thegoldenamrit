"use client";

import { Check, ChevronDown, MessageCircle, ShoppingBag, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector } from "@/components/product/VariantSelector";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { shippingConfig } from "@/config/shipping";
import { useStoreData } from "@/context/CatalogContext";
import { useCart } from "@/hooks/useCart";
import { useRecordRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { AVAILABILITY_LABEL, activeVariants, availabilityOf, defaultVariant, findCategory, findProduct, findVariant } from "@/lib/catalog-utils";
import { LABEL_FIELDS } from "@/lib/product-fields";
import type { Product } from "@/types/product";
import { cn, formatPrice, whatsappLink } from "@/lib/utils";

function Disclosure({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `pd-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div className="border-b border-forest/10">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between py-5 text-left font-display text-xl text-forest">
          {title}
          <ChevronDown className={cn("h-4 w-4 text-gold-deep transition-transform duration-500", open && "rotate-180")} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="pb-6 text-[0.95rem] leading-relaxed text-ink/75">
        {children}
      </div>
    </div>
  );
}

const SIZE_LABEL: Record<string, string> = { g: "Pack weights", kg: "Pack weights", ml: "Volumes", l: "Volumes", pcs: "Pack sizes", pack: "Pack sizes" };

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const { catalog, settings } = useStoreData();
  const { addItem, openDrawer } = useCart();
  const [variantId, setVariantId] = useState(() => defaultVariant(product).id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  useRecordRecentlyViewed(product.slug);

  const variant = findVariant(product, variantId) ?? defaultVariant(product);
  const availability = availabilityOf(variant);
  const soldOut = availability === "out_of_stock";
  const category = findCategory(catalog, product.categoryId);
  const subcategory = category?.subcategories.find((s) => s.id === product.subcategoryId);
  const maxQty = variant.trackInventory ? Math.max(1, Math.min(20, variant.stockQuantity)) : 20;
  const enquiry = whatsappLink(settings.contact.whatsapp, `Hello, I have a question about ${product.name} (${variant.label}).`);

  const sizes = activeVariants(product).map((v) => v.label).join(", ");
  const specs = [
    ...product.specifications,
    ...(product.productType !== "combo" ? [{ label: SIZE_LABEL[variant.unit] ?? "Sizes", value: sizes }] : []),
  ];
  const providedLabel = LABEL_FIELDS.filter((f) => product.label[f.key]);
  const missingLabel = LABEL_FIELDS.length - providedLabel.length;

  const add = () => {
    addItem(product.slug, variant.id, Math.min(quantity, maxQty));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <ProductGallery product={product} variant={variant} category={category} />
      </div>

      <div>
        <p className="eyebrow text-gold-deep">
          {category?.name}
          {subcategory ? ` · ${subcategory.name}` : ""}
        </p>
        <h1 className="mt-3 text-5xl leading-[1.02] text-forest sm:text-6xl">{product.name}</h1>
        <p className="mt-3 font-display text-2xl italic text-brown">{product.tagline}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="font-display text-4xl text-forest" aria-live="polite">{formatPrice(variant.price)}</p>
          {variant.compareAtPrice && variant.compareAtPrice > variant.price && <p className="text-lg text-ink/45 line-through">{formatPrice(variant.compareAtPrice)}</p>}
          <Badge tone={soldOut ? "muted" : availability === "low_stock" ? "warning" : "gold"}>{AVAILABILITY_LABEL[availability]}</Badge>
          {product.isNew && <Badge tone="forest">New</Badge>}
          {product.isSample && <Badge tone="sample">Sample data</Badge>}
        </div>
        {variant.mrp !== null && <p className="mt-1 text-xs text-ink/50">MRP {formatPrice(variant.mrp)} (inclusive of all taxes)</p>}

        {product.isSample && (
          <SampleNotice className="mt-6">This product, its sizes and prices are sample data for the preview store and are not confirmed inventory.</SampleNotice>
        )}

        <div className="mt-8 space-y-4">
          {product.description.map((p) => (
            <p key={p.slice(0, 24)} className="leading-relaxed text-ink/75">{p}</p>
          ))}
        </div>

        {product.bundleItems.length > 0 && (
          <div className="mt-8 border border-gold/40 bg-gold/5 p-5">
            <p className="eyebrow text-[0.62rem] text-gold-deep">What&apos;s inside</p>
            <ul className="mt-3 space-y-2 text-sm">
              {product.bundleItems.map((b) => {
                const p = findProduct(catalog, b.productSlug);
                const v = p && b.variantId ? findVariant(p, b.variantId) : undefined;
                return (
                  <li key={`${b.productSlug}-${b.variantId}`} className="flex justify-between gap-3">
                    {p ? <Link href={`/product/${p.slug}`} className="text-forest underline-offset-4 hover:underline">{p.name}</Link> : <span>{b.productSlug}</span>}
                    <span className="text-ink/60">{v?.label ?? ""} × {b.quantity}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {activeVariants(product).length > 1 && (
          <div className="mt-8">
            <p className="eyebrow mb-3 text-ink/60">{SIZE_LABEL[variant.unit]?.replace(/s$/, "") ?? "Size"}</p>
            <VariantSelector variants={product.variants} value={variant.id} onChange={(id) => { setVariantId(id); setQuantity(1); }} name={`pdp-${product.slug}`} />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <QuantitySelector value={Math.min(quantity, maxQty)} onChange={setQuantity} max={maxQty} disabled={soldOut} />
          <Button onClick={add} disabled={soldOut} size="lg" variant="secondary" className="flex-1 sm:flex-none">
            {added ? (<><Check className="h-4 w-4" /> Added to Cart</>) : (<><ShoppingBag className="h-4 w-4" /> {soldOut ? "Out of Stock" : "Add to Cart"}</>)}
          </Button>
          <Button
            onClick={() => {
              addItem(product.slug, variant.id, Math.min(quantity, maxQty));
              router.push("/checkout");
            }}
            disabled={soldOut}
            size="lg"
            className="w-full sm:w-auto"
          >
            <Zap className="h-4 w-4" /> Buy Now
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-5 text-sm">
          {added && <button type="button" onClick={openDrawer} className="text-gold-deep underline underline-offset-4">View cart</button>}
          {enquiry && (
            <a href={enquiry} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-forest/80 hover:text-forest">
              <MessageCircle className="h-4 w-4" /> Ask about this product on WhatsApp
            </a>
          )}
        </div>

        {product.highlights.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2">
            {product.highlights.map((h) => (
              <li key={h} className="border border-gold/40 px-3 py-1 text-xs uppercase tracking-[0.16em] text-gold-deep">{h}</li>
            ))}
          </ul>
        )}

        <div className="mt-10 border-t border-forest/10">
          {specs.length > 0 && (
            <Disclosure title="Specifications" defaultOpen>
              <dl className="divide-y divide-forest/10 border-y border-forest/10">
                {specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[10rem_1fr] gap-4 py-2.5 text-sm">
                    <dt className="text-ink/55">{s.label}</dt>
                    <dd className={s.value ? "text-ink" : "italic text-ink/40"}>{s.value ?? "To be confirmed"}</dd>
                  </div>
                ))}
              </dl>
            </Disclosure>
          )}
          <Disclosure title="Ingredients & label information">
            {providedLabel.length > 0 && (
              <dl className="mb-4 divide-y divide-forest/10 border-y border-forest/10">
                {providedLabel.map((f) => (
                  <div key={f.key} className="grid grid-cols-[10rem_1fr] gap-4 py-2.5 text-sm">
                    <dt className="text-ink/55">{f.label}</dt>
                    <dd className="whitespace-pre-line text-ink">{product.label[f.key]}</dd>
                  </div>
                ))}
              </dl>
            )}
            {missingLabel > 0 && (
              <SampleNotice>
                {providedLabel.length === 0 ? "Ingredients, allergen and label details" : "Further label details"} will be listed exactly as printed on the verified product label.
              </SampleNotice>
            )}
          </Disclosure>
          {product.usage.length > 0 && (
            <Disclosure title="How to use">
              <ul className="list-disc space-y-2 pl-5">{product.usage.map((u) => <li key={u}>{u}</li>)}</ul>
            </Disclosure>
          )}
          {product.storage.length > 0 && (
            <Disclosure title="Storage">
              <ul className="list-disc space-y-2 pl-5">{product.storage.map((s) => <li key={s}>{s}</li>)}</ul>
            </Disclosure>
          )}
          <Disclosure title="Shipping">
            <p>
              Flat delivery fee of {formatPrice(shippingConfig.flatRate)}
              {shippingConfig.freeShippingThreshold !== null && <>, free on orders of {formatPrice(shippingConfig.freeShippingThreshold)} and above</>}.{" "}
              {shippingConfig.deliveryEstimate ?? "Delivery timelines will be confirmed at launch."}
            </p>
            {shippingConfig.isSample && <SampleNotice className="mt-3">Shipping rates shown are placeholders.</SampleNotice>}
          </Disclosure>
        </div>
      </div>
    </div>
  );
}
