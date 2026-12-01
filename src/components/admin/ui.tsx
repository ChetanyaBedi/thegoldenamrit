import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputCls = "h-10 w-full border border-forest/20 bg-white px-3 text-sm text-ink focus:border-gold focus:outline-none disabled:bg-ink/5";
export const textareaCls = "w-full border border-forest/20 bg-white px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl text-forest">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("border border-forest/10 bg-ivory p-5 sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-2xl text-forest">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink/60">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint && !error && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs text-brown">{error}</span>}
    </label>
  );
}

const STATUS_TONE: Record<string, string> = {
  paid: "bg-forest text-ivory",
  confirmed: "bg-forest/80 text-ivory",
  processing: "bg-gold/30 text-ink",
  shipped: "bg-sage/60 text-ink",
  delivered: "bg-forest/15 text-forest",
  cod_pending: "bg-gold/25 text-ink",
  cod_collected: "bg-forest/15 text-forest",
  pending_payment: "bg-ink/10 text-ink/70",
  created: "bg-ink/10 text-ink/70",
  failed: "bg-brown/15 text-brown",
  cancelled: "bg-brown/15 text-brown",
  refunded: "bg-brown/10 text-brown",
  test: "border border-dashed border-brown/40 text-brown",
  test_no_payment: "border border-dashed border-brown/40 text-brown",
  approved: "bg-forest/15 text-forest",
  pending: "bg-gold/25 text-ink",
  rejected: "bg-brown/15 text-brown",
};

export function StatusPill({ status }: { status: string }) {
  return <span className={cn("inline-block whitespace-nowrap px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em]", STATUS_TONE[status] ?? "bg-ink/10")}>{status.replace(/_/g, " ")}</span>;
}

export function Notice({ tone = "ok", children }: { tone?: "ok" | "error"; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("border px-3 py-2 text-sm", tone === "ok" ? "border-forest/20 bg-forest/5 text-forest" : "border-brown/30 bg-brown/5 text-brown")}>
      {children}
    </p>
  );
}
