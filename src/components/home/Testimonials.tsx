import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/config/site";
import { testimonials } from "@/data/testimonials";

export function Testimonials() {
  const isSample = siteConfig.content.testimonialsAreSample;
  if (testimonials.length === 0) return null;

  return (
    <section aria-labelledby="voices-title" className="py-24 sm:py-32">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="Kitchen Stories"
          title={<span id="voices-title">Words from the Kitchen</span>}
        />
        {isSample && (
          <SampleNotice className="mx-auto mt-8 max-w-xl justify-center">
            Sample testimonials for layout preview only — these are not real customer reviews.
          </SampleNotice>
        )}
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <ScrollReveal as="li" key={t.id} delay={i * 0.1} className="relative flex flex-col border border-forest/10 bg-ivory p-8 sm:p-10">
              <span aria-hidden className="font-display text-7xl leading-none text-gold/60">&ldquo;</span>
              <blockquote className="-mt-4 flex-1 font-display text-2xl leading-snug text-forest">{t.quote}</blockquote>
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-forest/10 pt-5">
                <div>
                  <p className="text-sm font-semibold text-ink">{t.author}</p>
                  <p className="text-xs text-ink/55">{t.context}</p>
                </div>
                {isSample && <Badge tone="sample">Sample</Badge>}
              </div>
            </ScrollReveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
