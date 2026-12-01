"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { hingGuide } from "@/data/hing-guide";
import { cn } from "@/lib/utils";

/** "Understanding hing" — an accessible tabbed guide (arrow keys move between topics). */
export function HingEducation() {
  const [index, setIndex] = useState(0);
  const baseId = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const topic = hingGuide[index];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (index + keys[e.key] + hingGuide.length) % hingGuide.length;
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="guide-title" className="py-24 sm:py-32">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="Understanding Hing"
          title={<span id="guide-title">A Little Knowledge, a Lot of Flavour</span>}
          intro="Everything you need to know to cook confidently with asafoetida."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-16">
          <div role="tablist" aria-label="Hing guide topics" aria-orientation="vertical" onKeyDown={onKeyDown} className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {hingGuide.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`${baseId}-tab-${t.id}`}
                aria-selected={i === index}
                aria-controls={`${baseId}-panel`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => setIndex(i)}
                className={cn(
                  "group flex shrink-0 items-center gap-4 border-b px-1 py-4 text-left transition-colors lg:border-b lg:border-l-0",
                  i === index ? "border-gold text-forest" : "border-forest/10 text-ink/50 hover:text-forest",
                )}
              >
                <span className={cn("font-display text-lg italic", i === index ? "text-gold-deep" : "text-ink/35")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="whitespace-nowrap font-display text-xl sm:text-2xl">{t.title}</span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`${baseId}-panel`}
            aria-labelledby={`${baseId}-tab-${topic.id}`}
            className="relative min-h-[320px] border border-gold/30 bg-ivory-deep/50 p-8 sm:p-12"
          >
            <span aria-hidden className="pointer-events-none absolute right-8 top-4 font-display text-[9rem] leading-none text-gold/15">
              {String(index + 1).padStart(2, "0")}
            </span>
            <AnimatePresence mode="wait">
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45 }}
                className="relative"
              >
                <h3 className="text-4xl text-forest sm:text-5xl">{topic.title}</h3>
                <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-ink/75">
                  {topic.body.map((para) => (
                    <p key={para.slice(0, 24)}>{para}</p>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
