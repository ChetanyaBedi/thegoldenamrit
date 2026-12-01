"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { CategoryArt } from "@/components/visuals/CategoryArt";
import { PackShot } from "@/components/visuals/PackShot";
import type { Category } from "@/types/category";
import type { Product, ProductVariant } from "@/types/product";
import { cn, isUploadedMedia } from "@/lib/utils";

interface Slide {
  key: string;
  label: string;
  render: (thumb: boolean) => ReactNode;
}

export function ProductGallery({ product, variant, category }: { product: Product; variant: ProductVariant; category: Category | undefined }) {
  const photos = [...(variant.image ? [variant.image] : []), ...product.images];
  const slides: Slide[] =
    photos.length > 0
      ? photos.map((img, i) => ({
          key: `${img.src}-${i}`,
          label: img.alt,
          render: (thumb) => (
            <Image
              src={img.src}
              alt={thumb ? "" : img.alt}
              fill
              sizes={thumb ? "96px" : "(min-width:1024px) 50vw, 100vw"}
              unoptimized={isUploadedMedia(img.src)}
              className="object-cover"
              priority={i === 0 && !thumb}
            />
          ),
        }))
      : [
          {
            key: "pack",
            label: `${product.name} pack (illustration)`,
            render: (thumb) => <PackShot product={product} weightLabel={variant.label} idSuffix={thumb ? "-gt" : "-gm"} className="p-[7%]" />,
          },
          ...(category
            ? [{ key: "art", label: `${category.name} (illustration)`, render: () => <CategoryArt art={category.art} /> }]
            : []),
        ];

  const [active, setActive] = useState(0);
  const current = slides[Math.min(active, slides.length - 1)];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {slides.length > 1 && (
        <div role="tablist" aria-label="Product images" className="flex gap-3 md:flex-col">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={s.label}
              onClick={() => setActive(i)}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden border bg-parchment/70 transition-all md:h-24 md:w-24",
                i === active ? "border-gold ring-1 ring-gold" : "border-forest/10 opacity-70 hover:opacity-100",
              )}
            >
              {s.render(true)}
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-square flex-1 overflow-hidden bg-gradient-to-b from-parchment to-ivory-deep">
        <div aria-hidden className="absolute inset-[18%] rounded-full bg-gold/20 blur-3xl" />
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            role="tabpanel"
            aria-label={current.label}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0"
          >
            {current.render(false)}
          </motion.div>
        </AnimatePresence>
        {photos.length === 0 && (
          <span className="absolute bottom-3 right-3 bg-ivory/85 px-2 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-ink/55">
            Illustration · photography to come
          </span>
        )}
      </div>
    </div>
  );
}
