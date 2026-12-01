import Image from "next/image";
import { PackShot } from "@/components/visuals/PackShot";
import type { Product, ProductVariant } from "@/types/product";
import { cn, isUploadedMedia } from "@/lib/utils";

/** Variant photo → first product photo → generated pack illustration. */
export function ProductImage({
  product,
  variant,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className,
  idSuffix,
  priority,
}: {
  product: Product;
  variant?: ProductVariant;
  sizes?: string;
  className?: string;
  idSuffix?: string;
  priority?: boolean;
}) {
  const photo = variant?.image ?? product.images[0];
  if (photo) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} unoptimized={isUploadedMedia(photo.src)} className="object-cover" />
      </div>
    );
  }
  return <PackShot product={product} weightLabel={variant?.label} className={className} idSuffix={idSuffix} />;
}
