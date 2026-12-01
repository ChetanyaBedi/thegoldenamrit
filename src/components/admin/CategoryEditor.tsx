"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveCategoryAction, type ActionResult } from "@/app/admin/actions";
import { ImageListEditor } from "@/components/admin/ImageListEditor";
import { Field, inputCls, Notice, Panel, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { CategoryArt } from "@/components/visuals/CategoryArt";
import type { Category } from "@/types/category";

const ACCENTS = ["gold", "terracotta", "amber", "botanical", "sage", "forest"] as const;
const ARTS = ["hing", "spices", "oils", "whole-spices", "essentials", "combos"] as const;
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function CategoryEditor({ initial, isNew }: { initial: Category; isNew: boolean }) {
  const router = useRouter();
  const [c, setC] = useState(initial);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof Category>(k: K, v: Category[K]) => setC((x) => ({ ...x, [k]: v }));
  const fe = result && !result.ok ? result.fieldErrors ?? {} : {};

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveCategoryAction(JSON.stringify(c));
          setResult(r);
          if (r.ok && isNew) router.replace(`/admin/categories/${c.id}`);
          else if (r.ok) router.refresh();
        });
      }}
      className="grid gap-6 xl:grid-cols-[1fr_320px]"
    >
      <div className="space-y-6">
        <Panel title="Category">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={fe.name?.[0]}>
              <input className={inputCls} required value={c.name} onChange={(e) => setC((x) => ({ ...x, name: e.target.value, ...(isNew ? { id: slugify(e.target.value) } : {}) }))} />
            </Field>
            <Field label="Short name (navigation)" error={fe.shortName?.[0]}><input className={inputCls} required value={c.shortName} onChange={(e) => set("shortName", e.target.value)} /></Field>
            <Field label="URL slug" hint={isNew ? `/shop/${c.id || "…"}` : "Slugs can't change after creation (links and products depend on it)"} error={fe.id?.[0]}>
              <input className={inputCls} value={c.id} disabled={!isNew} onChange={(e) => set("id", slugify(e.target.value))} />
            </Field>
            <Field label="Sort order"><input type="number" className={inputCls} value={c.sortOrder} onChange={(e) => set("sortOrder", Math.max(0, Math.trunc(Number(e.target.value))))} /></Field>
            <Field label="Tagline" className="sm:col-span-2"><input className={inputCls} value={c.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
            <Field label="Description" className="sm:col-span-2"><textarea className={textareaCls} rows={2} value={c.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <Field label="Category story" hint="Editorial copy on the category page; blank line between paragraphs" className="sm:col-span-2">
              <textarea className={textareaCls} rows={5} value={c.story.join("\n\n")} onChange={(e) => set("story", e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean))} />
            </Field>
          </div>
        </Panel>
        <Panel title="Subcategories (filters)">
          <div className="space-y-2">
            {c.subcategories.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label="Subcategory name" className={inputCls} value={s.name} onChange={(e) => set("subcategories", c.subcategories.map((x, j) => (j === i ? { ...x, name: e.target.value, id: x.id || slugify(e.target.value) } : x)))} />
                <input aria-label="Subcategory ID" className={`${inputCls} w-48`} value={s.id} onChange={(e) => set("subcategories", c.subcategories.map((x, j) => (j === i ? { ...x, id: slugify(e.target.value) } : x)))} />
                <button type="button" onClick={() => set("subcategories", c.subcategories.filter((_, j) => j !== i))} className="p-2 text-ink/40 hover:text-brown" aria-label="Remove subcategory"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => set("subcategories", [...c.subcategories, { id: "", name: "" }])} className="flex items-center gap-1 text-sm text-gold-deep"><Plus className="h-4 w-4" /> Add subcategory</button>
          </div>
        </Panel>
        <Panel title="SEO">
          <div className="grid gap-4">
            <Field label="Page title"><input className={inputCls} maxLength={70} value={c.seo.title ?? ""} onChange={(e) => set("seo", { ...c.seo, title: e.target.value || undefined })} /></Field>
            <Field label="Meta description"><textarea className={textareaCls} rows={2} maxLength={170} value={c.seo.description ?? ""} onChange={(e) => set("seo", { ...c.seo, description: e.target.value || undefined })} /></Field>
          </div>
        </Panel>
      </div>
      <div className="space-y-6">
        <Panel title="Publish">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={c.active} onChange={(e) => set("active", e.target.checked)} /> Visible on the storefront</label>
          <p className="mt-2 text-xs text-ink/50">Hiding a category also hides its products.</p>
          {result && <div className="mt-4"><Notice tone={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Notice></div>}
          <Button type="submit" variant="secondary" className="mt-4 w-full" disabled={pending}>{pending ? "Saving…" : isNew ? "Create category" : "Save changes"}</Button>
        </Panel>
        <Panel title="Imagery">
          <div className="aspect-[4/3] overflow-hidden">
            {c.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin preview
              <img src={c.image.src} alt={c.image.alt} className="h-full w-full object-cover" />
            ) : (
              <CategoryArt art={c.art} />
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Accent"><select className={inputCls} value={c.accent} onChange={(e) => set("accent", e.target.value as Category["accent"])}>{ACCENTS.map((a) => <option key={a}>{a}</option>)}</select></Field>
            <Field label="Illustration"><select className={inputCls} value={c.art} onChange={(e) => set("art", e.target.value as Category["art"])}>{ARTS.map((a) => <option key={a}>{a}</option>)}</select></Field>
          </div>
          <div className="mt-4">
            <ImageListEditor images={c.image ? [c.image] : []} onChange={(imgs) => set("image", imgs[0] ?? null)} max={1} />
          </div>
        </Panel>
      </div>
    </form>
  );
}
