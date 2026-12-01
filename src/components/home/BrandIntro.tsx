import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";

const pillars = [
  { title: "Hing is our flagship", body: "Where we began, and still the pinch that defines our kitchen." },
  { title: "Spices are our heritage", body: "Everyday powders and blended masalas with colour, warmth and depth." },
  { title: "Oils are our philosophy", body: "Traditional cooking oils, each with the character of its region." },
];

export function BrandIntro() {
  return (
    <section id="our-essence" aria-labelledby="essence-title" className="relative overflow-hidden py-24 sm:py-32">
      <Emblem className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] opacity-[0.05]" />
      <Container>
        <ScrollReveal className="mx-auto max-w-4xl text-center">
          <p className="eyebrow text-gold-deep">The Golden Amrit</p>
          <h2 id="essence-title" className="mt-5 text-5xl leading-[1.02] text-forest sm:text-6xl lg:text-7xl">
            The Golden Essence of <em className="text-gold-deep">Every Indian Kitchen.</em>
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ink/70">
            An Indian kitchen is built from a handful of quiet essentials: the pinch of hing in hot ghee, the turmeric that colours
            the dal, the mustard oil that sizzles before the seeds go in. We bring those essentials together under one name, chosen
            and presented with the care they have always deserved.
          </p>
        </ScrollReveal>
        <ul className="mt-16 grid gap-px bg-forest/10 sm:grid-cols-3">
          {pillars.map((p, i) => (
            <ScrollReveal as="li" key={p.title} delay={i * 0.08} className="bg-ivory p-8 text-center">
              <span className="font-display text-3xl italic text-gold">{["I", "II", "III"][i]}</span>
              <h3 className="mt-3 text-2xl text-forest">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{p.body}</p>
            </ScrollReveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
