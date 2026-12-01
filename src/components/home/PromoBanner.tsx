import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";
import type { PromoBanner as PromoBannerSettings } from "@/config/site";

/** Admin-managed editorial banner (/admin/content). Renders nothing while disabled or empty. */
export function PromoBanner({ banner, className }: { banner: PromoBannerSettings; className?: string }) {
  if (!banner.enabled || !banner.title.trim()) return null;
  return (
    <section aria-label={banner.title} className={className}>
      <Container>
        <div className="grain relative grid overflow-hidden bg-forest text-ivory md:grid-cols-[1.2fr_1fr]">
          <div className="relative z-[2] px-8 py-12 sm:px-12 sm:py-14">
            {banner.eyebrow && <p className="eyebrow text-gold">{banner.eyebrow}</p>}
            <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">{banner.title}</h2>
            {banner.text && <p className="mt-4 max-w-lg leading-relaxed text-ivory/75">{banner.text}</p>}
            {banner.href && (
              <ButtonLink href={banner.href} className="mt-8" size="lg">
                {banner.ctaLabel || "Explore"}
              </ButtonLink>
            )}
          </div>
          <div className="relative min-h-[220px]">
            {banner.image ? (
              <Image src={banner.image.src} alt={banner.image.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,rgba(201,162,74,0.25),transparent_65%)]">
                <Emblem className="h-32 w-32 opacity-70" />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
