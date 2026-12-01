"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TadkaStages } from "@/components/visuals/TadkaStages";
import { cn } from "@/lib/utils";

const steps = [
  {
    title: "Heat the ghee",
    body: "Warm ghee or oil until it shimmers. Hing needs real heat to release its aroma.",
  },
  {
    title: "Let the seeds crackle",
    body: "Cumin, mustard or fenugreek go in first. Wait for the crackle — that's the cue.",
  },
  {
    title: "Add the pinch",
    body: "A small pinch of hing, stirred for just a few seconds. The raw sharpness softens into a deep, savoury fragrance.",
  },
  {
    title: "The dish transforms",
    body: "Pour the tadka over dal, or add your vegetables. The aroma carries through every spoonful.",
  },
];

function Step({ index, active, onActive }: { index: number; active: boolean; onActive: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  const s = steps[index];
  return (
    <li ref={ref} className="relative py-10 pl-14 sm:py-14 lg:min-h-[48vh] lg:py-[14vh]">
      <span
        className={cn(
          "absolute left-0 top-10 grid h-9 w-9 place-items-center rounded-full border font-display text-lg transition-all duration-700 sm:top-14 lg:top-[14vh]",
          active ? "border-gold bg-gold text-forest-deep" : "border-ivory/25 text-ivory/50",
        )}
      >
        {index + 1}
      </span>
      <h3 className={cn("text-3xl transition-colors duration-700 sm:text-4xl", active ? "text-ivory" : "text-ivory/45")}>{s.title}</h3>
      <p className={cn("mt-4 max-w-md text-lg leading-relaxed transition-colors duration-700", active ? "text-ivory/75" : "text-ivory/35")}>{s.body}</p>
    </li>
  );
}

/** "The art of cooking with hing" — a scroll-driven tadka sequence. */
export function CookingJourney() {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby="journey-title" className="grain relative bg-forest-deep text-ivory">
      <Container className="relative z-[2] py-24 sm:py-32">
        <SectionHeading
          tone="light"
          eyebrow="The Art of Cooking with Hing"
          title={
            <span id="journey-title">
              Four moments. <em className="text-gold-light">One transformation.</em>
            </span>
          }
          intro="The tadka is where hing comes alive. Here is how a pinch turns an ordinary dish into something aromatic."
        />
        <div className="mt-12 grid gap-10 lg:mt-4 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-[14vh] lg:h-[72vh] lg:self-start">
            <motion.div
              className="relative mx-auto flex aspect-square h-full max-h-[560px] w-full max-w-[560px] items-center justify-center"
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <TadkaStages stage={active} />
              <p className="absolute bottom-2 left-1/2 -translate-x-1/2 eyebrow text-[0.62rem] text-gold" aria-live="polite">
                Step {active + 1} · {steps[active].title}
              </p>
            </motion.div>
          </div>
          <div className="relative">
            <span aria-hidden className="absolute bottom-10 left-[17px] top-10 w-px bg-ivory/15" />
            <ol>
              {steps.map((_, i) => (
                <Step key={i} index={i} active={active === i} onActive={setActive} />
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
