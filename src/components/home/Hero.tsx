"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CookingAnimation } from "@/components/home/CookingAnimation";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

const STRIP = [
  { label: "Hing", href: "/shop/hing" },
  { label: "Spices", href: "/shop/spices" },
  { label: "Cooking Oils", href: "/shop/oils" },
  { label: "Kitchen Essentials", href: "/shop/kitchen-essentials" },
];

const rise = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, delay: 0.25 + i * 0.14, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  const video = siteConfig.hero.video;

  return (
    <section aria-labelledby="hero-title" className="grain relative isolate overflow-hidden bg-forest-deep text-ivory">
      {/* Atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_62%,rgba(201,140,58,0.38),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_10%,rgba(36,80,59,0.9),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(5,15,10,0.65))]" />
      </div>

      {video && (
        <div aria-hidden className="absolute inset-0 -z-10">
          <video
            className="h-full w-full object-cover opacity-70"
            src={video.src}
            poster={video.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/70 to-transparent" />
        </div>
      )}

      <Container className="relative z-[2]">
        <div className="grid min-h-[min(calc(100svh-64px),900px)] items-center gap-6 pb-16 pt-[112px] md:pt-[124px] lg:grid-cols-[1.02fr_1fr] lg:gap-4 lg:pb-20">
          <div className="max-w-xl">
            <motion.p variants={rise} initial="hidden" animate="show" custom={0} className="eyebrow flex items-center gap-3 text-gold">
              <span aria-hidden className="h-px w-10 bg-gold/70" />
              Premium Indian Kitchen Essentials
            </motion.p>
            <motion.h1
              id="hero-title"
              variants={rise}
              initial="hidden"
              animate="show"
              custom={1}
              className="mt-6 text-[2.9rem] leading-[0.98] sm:text-7xl lg:text-[5.4rem]"
            >
              Small Pinch.
              <span className="mt-1 block italic text-gold-light">Extraordinary Flavour.</span>
            </motion.h1>
            <motion.p variants={rise} initial="hidden" animate="show" custom={2} className="mt-7 max-w-md text-base leading-relaxed text-ivory/75 sm:text-lg">
              Discover authentic Indian spices, traditional cooking oils and the timeless ingredients that bring every meal to life.
            </motion.p>
            <motion.div variants={rise} initial="hidden" animate="show" custom={3} className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href="/shop" size="lg">
                Explore Our Collection
              </ButtonLink>
              <ButtonLink href="/about" size="lg" variant="outline-light">
                Discover Our Story
              </ButtonLink>
            </motion.div>
          </div>

          {!video && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-[460px] sm:max-w-[560px] lg:max-w-[660px]"
            >
              <CookingAnimation className="h-auto w-full drop-shadow-[0_40px_60px_rgba(0,0,0,0.45)]" />
            </motion.div>
          )}
        </div>
      </Container>

      <nav aria-label="Featured categories" className="relative z-[2] border-t border-ivory/10 bg-forest-deep/60 backdrop-blur-sm">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 divide-ivory/10 sm:grid-cols-4 sm:divide-x">
          {STRIP.map((c, i) => (
            <motion.li key={c.href} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.1, duration: 0.8 }}>
              <Link href={c.href} className="group flex items-center justify-center gap-3 px-4 py-5 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-ivory/75 transition-colors hover:text-gold-light">
                <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gold transition-transform duration-500 group-hover:rotate-[225deg]" />
                {c.label}
              </Link>
            </motion.li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
