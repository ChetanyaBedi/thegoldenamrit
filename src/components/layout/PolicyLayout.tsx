import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { SampleNotice } from "@/components/ui/SampleNotice";

/** Shared shell for policy pages. All policy text is a TEMPLATE pending legal review. */
export function PolicyLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <article className="mx-auto max-w-3xl">
        <p className="eyebrow text-gold-deep">Policies</p>
        <h1 className="mt-4 text-5xl text-forest sm:text-6xl">{title}</h1>
        <p className="mt-3 text-sm text-ink/50">Last updated: [date to be confirmed]</p>
        <SampleNotice className="mt-8">
          Template policy. Text in [square brackets] must be completed, and the full policy should be reviewed by a qualified
          legal adviser, before the store goes live.
        </SampleNotice>
        <div className="prose-brand mt-6">{children}</div>
      </article>
    </Container>
  );
}
