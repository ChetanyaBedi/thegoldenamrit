"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

type Status = { kind: "idle" | "sending" } | { kind: "done" } | { kind: "error"; message: string };

/** Review submission for verified buyers (order number + email must match an order containing this product). */
export function ReviewForm({ productSlug, productName }: { productSlug: string; productName: string }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "sending" });
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, productSlug }) });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "We couldn't save your review.");
      setStatus({ kind: "done" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  if (status.kind === "done") {
    return <p role="status" className="mt-6 border border-forest/20 bg-forest/5 p-4 text-sm text-forest">Thank you. Your review has been received and will appear once it has been checked.</p>;
  }
  if (!open) {
    return (
      <Button variant="ghost" className="mt-6 text-[0.72rem]" onClick={() => setOpen(true)}>
        Bought this? Write a review →
      </Button>
    );
  }

  const field = "mt-1 h-11 w-full border border-forest/20 bg-ivory px-3 text-sm focus:border-gold";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 border border-forest/10 bg-ivory-deep/40 p-5" aria-label={`Review ${productName}`}>
      <p className="text-xs text-ink/60">To keep reviews genuine, enter the order number and email from your purchase.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-ink/70">Order number<input name="orderNumber" required placeholder="TGA-…" className={field} /></label>
        <label className="text-xs text-ink/70">Order email<input name="email" type="email" required className={field} /></label>
        <label className="text-xs text-ink/70">Your name (shown publicly)<input name="name" required className={field} /></label>
        <label className="text-xs text-ink/70">
          Rating
          <select name="rating" defaultValue="5" className={field}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
          </select>
        </label>
      </div>
      <label className="block text-xs text-ink/70">Title (optional)<input name="title" maxLength={80} className={field} /></label>
      <label className="block text-xs text-ink/70">Review<textarea name="body" required minLength={10} maxLength={1500} rows={4} className={`${field} h-auto py-2`} /></label>
      {status.kind === "error" && <p role="alert" className="text-sm text-brown">{status.message}</p>}
      <Button type="submit" variant="secondary" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : "Submit review"}</Button>
    </form>
  );
}
