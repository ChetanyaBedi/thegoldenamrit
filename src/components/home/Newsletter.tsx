import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";
import { NewsletterForm } from "@/components/ui/NewsletterForm";

export function Newsletter() {
  return (
    <section aria-labelledby="newsletter-title" className="px-5 pb-24 sm:px-8 sm:pb-32">
      <Container className="grain relative overflow-hidden bg-brown-deep !px-0 text-ivory">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(201,162,74,0.35),transparent_60%)]" />
        <div className="relative z-[2] grid items-center gap-10 px-8 py-16 sm:px-14 md:grid-cols-[auto_1fr_1fr] md:gap-14 md:py-20">
          <Emblem className="hidden h-24 w-24 md:block" />
          <div>
            <p className="eyebrow text-gold">The Golden Letter</p>
            <h2 id="newsletter-title" className="mt-3 text-4xl leading-tight sm:text-5xl">
              Recipes, rituals &amp; first looks.
            </h2>
          </div>
          <div>
            <p className="mb-4 text-sm leading-relaxed text-ivory/70">
              Occasional letters with seasonal recipes, cooking notes and news of new blends. No clutter.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
