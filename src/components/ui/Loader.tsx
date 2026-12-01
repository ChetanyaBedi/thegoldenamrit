import { Emblem } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

/** Premium loading state: the emblem breathing inside a slowly turning ring. */
export function Loader({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center justify-center gap-5", className)}>
      <div className="relative h-16 w-16">
        <span className="absolute inset-0 animate-spin rounded-full border border-gold/20 border-t-gold [animation-duration:1.6s]" />
        <Emblem className="absolute inset-2 animate-pulse" />
      </div>
      <span className="eyebrow text-gold-deep">{label}…</span>
    </div>
  );
}
