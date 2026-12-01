"use client";

import { ArrowUp, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { inputCls } from "@/components/admin/ui";
import type { ProductImage } from "@/types/product";

/** Upload (stored in the database), add by URL, set alt text, reorder and remove images. */
export function ImageListEditor({ images, onChange, max = 12 }: { images: ProductImage[]; onChange: (next: ProductImage[]) => void; max?: number }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/admin/media", { method: "POST", body });
      const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
      onChange([...images, { src: data.url, alt: file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]/g, " ") }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <ul className="space-y-2">
          {images.map((img, i) => (
            <li key={`${img.src}-${i}`} className="flex items-center gap-3 border border-forest/10 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary uploaded/URL images */}
              <img src={img.src} alt="" className="h-14 w-14 shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-ink/50">{img.src}</p>
                <input
                  aria-label="Alt text"
                  value={img.alt}
                  placeholder="Describe the image (alt text)"
                  onChange={(e) => onChange(images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  className={`${inputCls} mt-1 h-8`}
                />
              </div>
              <button type="button" disabled={i === 0} onClick={() => onChange([images[i], ...images.filter((_, j) => j !== i)])} className="p-2 text-ink/50 hover:text-forest disabled:opacity-30" aria-label="Make primary image">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="p-2 text-ink/50 hover:text-brown" aria-label="Remove image">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {images.length < max && (
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" id="img-upload" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <label htmlFor="img-upload" className="inline-flex h-9 cursor-pointer items-center gap-2 bg-forest px-3 text-xs font-semibold uppercase tracking-[0.12em] text-ivory">
            <Upload className="h-3.5 w-3.5" /> {busy ? "Uploading…" : "Upload image"}
          </label>
          <span className="text-xs text-ink/40">or</span>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/images/products/photo.jpg or https://…" className={`${inputCls} h-9 max-w-xs`} aria-label="Image URL" />
          <button
            type="button"
            onClick={() => {
              if (!url.trim()) return;
              onChange([...images, { src: url.trim(), alt: "" }]);
              setUrl("");
            }}
            className="h-9 border border-forest/20 px-3 text-xs"
          >
            Add URL
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-xs text-brown">{error}</p>}
      <p className="text-xs text-ink/45">JPEG, PNG, WebP or AVIF, up to 4 MB. External URLs must be allowed in next.config.ts → images.remotePatterns.</p>
    </div>
  );
}
