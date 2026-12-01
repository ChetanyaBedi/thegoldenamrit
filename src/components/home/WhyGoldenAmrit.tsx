import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Brand values. Copy is written as intent and character — not as certifications,
 * test results or sourcing claims. Update once verified details are available.
 */
const pillars = [
  {
    numeral: "I",
    title: "Respect for Indian culinary heritage",
    body: "We start from how Indian kitchens have always cooked: the tadka, the slow-simmered dal, the regional oil. Everything else follows from that.",
  },
  {
    numeral: "II",
    title: "Carefully presented ingredients",
    body: "Every product is chosen for the role it plays in the pot, and presented so you know exactly what it is and how to use it.",
  },
  {
    numeral: "III",
    title: "Attention to quality",
    body: "From the texture of a powder to the seal on a lid, we sweat the small details so the aroma reaches your kitchen intact.",
  },
  {
    numeral: "IV",
    title: "Traditional flavours",
    body: "Familiar tastes: the deep savour of hing, the warmth of garam masala, the pungency of mustard oil.",
  },
  {
    numeral: "V",
    title: "Thoughtful packaging",
    body: "Packs designed to keep their contents well and to look at home on your shelf.",
  },
  {
    numeral: "VI",
    title: "Convenient shopping",
    body: "Hing, spices, oils and essentials in one place, with secure checkout and support when you need it.",
  },
];

export function WhyGoldenAmrit() {
  return (
    <section aria-labelledby="why-title" className="grain relative overflow-hidden bg-forest py-24 text-ivory sm:py-32">
      <Emblem className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] opacity-[0.05]" />
      <Container className="relative z-[2]">
        <div className="grid gap-16 lg:grid-cols-[0.9fr_1.4fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              tone="light"
              eyebrow="Why The Golden Amrit"
              title={
                <span id="why-title">
                  Crafted for the cook who <em className="text-gold-light">notices.</em>
                </span>
              }
              intro="The principles behind every pack that carries our name."
            />
          </div>
          <ol className="divide-y divide-ivory/12 border-y border-ivory/12">
            {pillars.map((p, i) => (
              <ScrollReveal as="li" key={p.numeral} delay={i * 0.05} className="group grid grid-cols-[3.5rem_1fr] gap-6 py-8 sm:grid-cols-[5rem_1fr] sm:py-10">
                <span className="font-display text-4xl italic text-gold/80 transition-colors group-hover:text-gold-light sm:text-5xl">{p.numeral}</span>
                <div>
                  <h3 className="text-2xl text-ivory sm:text-3xl">{p.title}</h3>
                  <p className="mt-3 max-w-xl leading-relaxed text-ivory/65">{p.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
