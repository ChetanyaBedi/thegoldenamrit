import { ParallaxSection } from "@/components/animations/ParallaxSection";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CookingJourney } from "@/components/home/CookingJourney";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CategoryArt } from "@/components/visuals/CategoryArt";

/** The flagship story: hing keeps its own chapter even as the brand grows. */
export function HingStory() {
  return (
    <section aria-labelledby="pinch-title">
      <div className="relative overflow-hidden py-24 sm:py-32">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
            <ScrollReveal className="relative order-2 lg:order-1">
              <ParallaxSection distance={30} className="relative aspect-square w-full overflow-hidden">
                <CategoryArt art="hing" />
              </ParallaxSection>
              <div aria-hidden className="absolute -bottom-6 -right-4 hidden border border-gold/50 bg-ivory px-6 py-4 shadow-lg sm:block">
                <p className="font-display text-3xl italic text-forest">ek chutki</p>
                <p className="eyebrow mt-1 text-[0.6rem] text-gold-deep">one pinch</p>
              </div>
            </ScrollReveal>
            <div className="order-1 lg:order-2">
              <ScrollReveal>
                <p className="eyebrow flex items-center gap-3 text-gold-deep">
                  <span aria-hidden className="h-px w-8 bg-current opacity-60" /> Our Flagship · Hing
                </p>
                <h2 id="pinch-title" className="mt-5 text-5xl leading-[1.02] text-forest sm:text-6xl lg:text-7xl">
                  The Magic Is in <em className="text-gold-deep">the Pinch.</em>
                </h2>
              </ScrollReveal>
              <ScrollReveal delay={0.1}>
                <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/75">
                  <p>In Indian kitchens, hing is rarely measured in spoons. It is measured in pinches: a few grains dropped into hot ghee just as the cumin begins to crackle.</p>
                  <p>In that instant its sharp raw note melts into something deep and savoury. A humble dal becomes fragrant, and a simple sabzi becomes memorable.</p>
                  <p className="font-display text-2xl italic leading-snug text-forest">The Golden Amrit began with that moment. It is still the heart of everything we make.</p>
                </div>
              </ScrollReveal>
              <ScrollReveal delay={0.2} className="mt-10 flex flex-wrap gap-4">
                <ButtonLink href="/shop/hing">Shop Hing</ButtonLink>
                <ButtonLink href="/about" variant="ghost" className="text-[0.75rem]">Read our story →</ButtonLink>
              </ScrollReveal>
            </div>
          </div>
        </Container>
      </div>
      <CookingJourney />
    </section>
  );
}
