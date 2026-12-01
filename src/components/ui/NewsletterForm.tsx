"use client";

import { ArrowRight, Check } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { newsletterSchema } from "@/lib/validations";
import { cn } from "@/lib/utils";

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "success" } | { kind: "error"; message: string };

/**
 * Newsletter sign-up. Shows success ONLY when /api/newsletter confirms it;
 * if no provider is connected the API returns 503 and that message is shown.
 */
export function NewsletterForm({ tone = "light", compact = false }: { tone?: "light" | "dark"; compact?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const id = useId();
  const light = tone === "light";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email")?.toString() ?? "";
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      setStatus({ kind: "error", message: parsed.error.issues[0]?.message ?? "Please enter a valid email address." });
      return;
    }
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      setStatus({ kind: "success" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  if (status.kind === "success") {
    return (
      <p role="status" className={cn("flex items-center gap-2 text-sm", light ? "text-gold-light" : "text-forest")}>
        <Check className="h-4 w-4" /> You&apos;re on the list. Thank you for joining us.
      </p>
    );
  }

  const errorId = `${id}-error`;
  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <div
        className={cn(
          "flex items-center border-b transition-colors focus-within:border-gold",
          light ? "border-ivory/35" : "border-forest/30",
        )}
      >
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={status.kind === "error"}
          aria-describedby={status.kind === "error" ? errorId : undefined}
          className={cn(
            "h-12 flex-1 bg-transparent focus:outline-none",
            compact ? "text-sm" : "text-base",
            light ? "text-ivory placeholder:text-ivory/45" : "text-ink placeholder:text-ink/40",
          )}
        />
        <button
          type="submit"
          disabled={status.kind === "loading"}
          className={cn(
            "eyebrow flex h-12 items-center gap-2 pl-4 transition-colors",
            light ? "text-gold hover:text-gold-light" : "text-gold-deep hover:text-forest",
          )}
        >
          {status.kind === "loading" ? "Joining…" : "Subscribe"}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
      {status.kind === "error" && (
        <p id={errorId} role="alert" className={cn("mt-2 text-xs", light ? "text-gold-light" : "text-brown")}>
          {status.message}
        </p>
      )}
    </form>
  );
}
