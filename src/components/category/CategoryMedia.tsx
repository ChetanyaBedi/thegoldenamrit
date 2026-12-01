import Image from "next/image";
import { CategoryArt } from "@/components/visuals/CategoryArt";
import type { Category } from "@/types/category";
import { cn, isUploadedMedia } from "@/lib/utils";

/** Category photograph if uploaded, otherwise the built-in illustration. */
export function CategoryMedia({ category, className, sizes = "(min-width:1024px) 33vw, 100vw", priority }: { category: Category; className?: string; sizes?: string; priority?: boolean }) {
  if (category.image) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <Image src={category.image.src} alt={category.image.alt} fill sizes={sizes} priority={priority} unoptimized={isUploadedMedia(category.image.src)} className="object-cover" />
      </div>
    );
  }
  return <CategoryArt art={category.art} className={className} />;
}
