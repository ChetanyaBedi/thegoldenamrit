import type { Metadata } from "next";
import { ParallaxSection } from "@/components/animations/ParallaxSection";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { CategoryArt } from "@/components/visuals/CategoryArt";

export const metadata: Metadata = {
  title: "Our Story",
  description: "The story behind The Golden Amrit: a premium Indian kitchen essentials brand that began with a single pinch of hing.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="grain relative overflow-hidden bg-forest-deep text-ivory">
        <Emblem className="pointer-events-none absolute -right-24 top-1/2 h-[520px] w-[520px] -translate-y-1/2 opacity-[0.07]" />
        <Container className="relative z-[2] py-24 sm:py-36">
          <p className="eyebrow text-gold">Our Story</p>
          <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
            Amrit means <em className="text-gold-light">nectar.</em>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ivory/70">
            We named our brand for the most precious thing a kitchen can offer: the golden moment when a dish comes alive.
            It began with hing. It continues with everything that shares its shelf.
          </p>
        </Container>
      </section>

      <Container className="py-24 sm:py-32">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <ScrollReveal>
            <ParallaxSection distance={24} className="aspect-square overflow-hidden">
              <CategoryArt art="hing" />
            </ParallaxSection>
          </ScrollReveal>
          <div className="prose-brand max-w-xl">
            <h2 className="!mt-0">It began with a pinch</h2>
            <p>
              Hing is the quiet foundation of countless Indian dishes. A pinch in hot ghee carries the aroma of a whole meal;
              it is what makes dal taste like home. That small, golden transformation is where The Golden Amrit began, and
              hing remains our flagship.
            </p>
            <h3>Then, the rest of the kitchen</h3>
            <p>
              A tadka is never hing alone. There is the cumin that crackles first, the turmeric that colours the pot, the
              mustard or groundnut oil the whole dish is cooked in. So we grew to include the spices, masalas, oils and whole
              ingredients that belong beside it.
            </p>
            <h3>Traditional essence, modern care</h3>
            <p>
              We pair the knowledge of traditional Indian kitchens with thoughtful, modern presentation, so that everyday
              essentials feel as considered as they deserve to be.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-24 max-w-3xl text-center">
          <SampleNotice className="justify-center text-left">
            Founder story placeholder: add the real origin of The Golden Amrit here: who started it, why, and anything verified
            about how products are selected. Avoid sourcing, purity or processing claims until they are confirmed.
          </SampleNotice>
          <p className="mt-12 font-display text-3xl italic leading-snug text-forest sm:text-4xl">
            &ldquo;Small pinch. Extraordinary flavour.&rdquo;
          </p>
          <ButtonLink href="/shop" size="lg" className="mt-10">
            Explore Our Collection
          </ButtonLink>
        </div>
      </Container>
    </>
  );
}
