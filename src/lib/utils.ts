import { siteConfig } from "@/config/site";

/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** Format rupees, e.g. 1299 → "₹1,299"; 99.5 → "₹99.5" */
export function formatPrice(rupees: number): string {
  return inr.format(rupees);
}

export function formatPaise(paise: number): string {
  return inr.format(paise / 100);
}

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Build a wa.me link, or `null` when no WhatsApp number is configured. */
export function whatsappLink(number: string | null | undefined, message?: string): string | null {
  const digits = number?.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** Deterministic pseudo-random generator (SSR-safe) for decorative layouts. */
export function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function hashString(str: string): number {
  return str.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);
}

/** Next/Image can't optimise images served from our own media API route; render those unoptimised. */
export function isUploadedMedia(src: string): boolean {
  return src.startsWith("/api/media/");
}
