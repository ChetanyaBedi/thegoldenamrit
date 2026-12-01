import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "gold" | "forest" | "muted" | "warning" | "sample";

const tones: Record<Tone, string> = {
  gold: "bg-gold/15 text-gold-deep border-gold/40",
  forest: "bg-forest text-ivory border-forest",
  muted: "bg-ink/5 text-ink/60 border-ink/10",
  warning: "bg-brown/10 text-brown border-brown/25",
  sample: "bg-ivory/90 text-brown border-dashed border-brown/40",
};

export function Badge({ tone = "gold", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
