import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A visible, honest marker for placeholder content that must be replaced before launch. */
export function SampleNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 border border-dashed border-brown/35 bg-parchment/50 px-3 py-2 text-xs leading-relaxed text-brown",
        className,
      )}
    >
      <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
