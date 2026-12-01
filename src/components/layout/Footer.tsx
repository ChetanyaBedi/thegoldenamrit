"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "@/components/ui/NewsletterForm";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useStoreData } from "@/context/CatalogContext";

// Developer credit link (footer, bottom-right)
const DEVELOPER_LINKEDIN = "https://chetanyabedi.lovable.app/";

export function Footer() {
  const { catalog, settings } = useStoreData();
  const socials = settings.social.filter((s) => s.href);
  const columns = [
    { title: "Shop", links: [{ label: "All Products", href: "/shop" }, ...catalog.categories.map((c) => ({ label: c.name, href: `/shop/${c.id}` }))] },
    { title: "The Brand", links: footerNav.brand },
    { title: "Policies", links: footerNav.policies },
  ];

  return (
    <footer className="grain relative mt-auto bg-forest-deep text-ivory">
      <Container className="relative z-[2] pb-10 pt-20">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Logo tone="light" />
            <p className="mt-6 text-sm leading-relaxed text-ivory/65">
              {siteConfig.tagline} Authentic hing, spices, traditional cooking oils and the whole ingredients of an Indian kitchen.
            </p>
            <div className="mt-8">
              <p className="eyebrow text-gold">Letters from the kitchen</p>
              <div className="mt-2">
                <NewsletterForm compact />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="eyebrow text-gold">{col.title}</h2>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-ivory/70 transition-colors hover:text-gold-light">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="gold-rule mt-16 opacity-40" />

        <div className="mt-8 flex flex-col gap-4 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.name}
            {settings.legalName ? ` · ${settings.legalName}` : ""}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            {socials.length > 0 && (
              <ul className="flex gap-6">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href!} target="_blank" rel="noopener noreferrer" className="uppercase tracking-[0.2em] hover:text-gold-light">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <a href={DEVELOPER_LINKEDIN} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold-light" aria-label="Meet the developer on LinkedIn">
              Meet the developer
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
