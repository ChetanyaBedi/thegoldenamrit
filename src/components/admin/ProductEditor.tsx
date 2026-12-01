"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProductAction, saveProductAction, setProductActiveAction, type ActionResult } from "@/app/admin/actions";
import { ImageListEditor } from "@/components/admin/ImageListEditor";
import { Field, inputCls, Notice, Panel, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { PackShot } from "@/components/visuals/PackShot";
import { formatMeasure, LABEL_FIELDS, PRODUCT_TYPES, SPEC_TEMPLATES, UNITS } from "@/lib/product-fields";
import type { Category } from "@/types/category";
import type { MeasurementUnit, Product, ProductVariant } from "@/types/product";

const STYLES = ["tin", "jar", "pouch", "carton", "bottle", "giftbox"] as const;
const TONES = ["forest", "brown", "gold", "sage", "terracotta", "amber", "ivory"] as const;
const CONTENTS = ["powder", "seeds", "pods", "resin", "leaves", "sticks", "liquid", "none"] as const;

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const paragraphs = (s: string) => s.split(/\n\s*\n/).map((l) => l.trim()).filter(Boolean);
const num = (s: string) => (s.trim() === "" ? null : Number(s));

function newVariant(slug: string, i: number): ProductVariant {
  const id = `${slug || "product"}-v${Date.now().toString(36)}${i}`;
  return { id, sku: `TGA-${id.toUpperCase()}`.slice(0, 60), label: "", measurementValue: 100, unit: "g", price: 0, compareAtPrice: null, mrp: null, stockQuantity: 0, trackInventory: true, image: null, active: true };
}

export function ProductEditor({ initial, isNew, categories, products }: { initial: Product; isNew: boolean; categories: Category[]; products: Pick<Product, "slug" | "name" | "variants">[] }) {
  const router = useRouter();
  const [p, setP] = useState<Product>(initial);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const setVariant = (i: number, patch: Partial<ProductVariant>) => set("variants", p.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const category = categories.find((c) => c.id === p.categoryId);
  const fe = result && !result.ok ? result.fieldErrors ?? {} : {};
  const others = products.filter((x) => x.slug !== p.slug);

  const save = () =>
    start(async () => {
      const res = await saveProductAction(JSON.stringify(p));
      setResult(res);
      if (res.ok && isNew) router.replace(`/admin/products/${encodeURIComponent(p.id)}`);
      else if (res.ok) router.refresh();
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="grid gap-6 xl:grid-cols-[1fr_320px]"
    >
      <div className="space-y-6">
        <Panel title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" error={fe.name?.[0]} className="sm:col-span-2">
              <input
                className={inputCls}
                value={p.name}
                required
                onChange={(e) => {
                  const name = e.target.value;
                  setP((x) => ({ ...x, name, ...(isNew ? { slug: slugify(name), id: slugify(name) } : {}) }));
                }}
              />
            </Field>
            <Field label="URL slug" hint={`/product/${p.slug || "…"}`} error={fe.slug?.[0]}>
              <input className={inputCls} value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} />
            </Field>
            <Field label="Product type" hint="Controls which specification fields are expected">
              <select className={inputCls} value={p.productType} onChange={(e) => set("productType", e.target.value as Product["productType"])}>
                {PRODUCT_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </Field>
            <Field label="Category">
              <select className={inputCls} value={p.categoryId} onChange={(e) => setP((x) => ({ ...x, categoryId: e.target.value, subcategoryId: null }))}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}{c.active ? "" : " (inactive)"}</option>)}
              </select>
            </Field>
            <Field label="Subcategory">
              <select className={inputCls} value={p.subcategoryId ?? ""} onChange={(e) => set("subcategoryId", e.target.value || null)}>
                <option value="">None</option>
                {category?.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Tagline" className="sm:col-span-2"><input className={inputCls} value={p.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
            <Field label="Short description" hint="Shown on product cards" className="sm:col-span-2">
              <textarea className={textareaCls} rows={2} value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
            </Field>
            <Field label="Full description" hint="Separate paragraphs with a blank line" className="sm:col-span-2">
              <textarea className={textareaCls} rows={6} value={p.description.join("\n\n")} onChange={(e) => set("description", paragraphs(e.target.value))} />
            </Field>
            <Field label="Highlights" hint="Comma separated, e.g. Everyday tadka, Easy to measure" className="sm:col-span-2">
              <input className={inputCls} value={p.highlights.join(", ")} onChange={(e) => set("highlights", e.target.value.split(",").map((h) => h.trim()).filter(Boolean))} />
            </Field>
          </div>
        </Panel>

        <Panel title="Variants, pricing & inventory" actions={<button type="button" onClick={() => set("variants", [...p.variants, newVariant(p.slug, p.variants.length)])} className="flex items-center gap-1 text-sm text-gold-deep hover:text-forest"><Plus className="h-4 w-4" /> Add variant</button>}>
          {fe.variants && <div className="mb-3"><Notice tone="error">{fe.variants[0]}</Notice></div>}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="text-[0.62rem] uppercase tracking-[0.12em] text-ink/50">
                <tr>
                  <th className="pb-2 pr-2">Size</th><th className="pr-2">Unit</th><th className="pr-2">Label</th><th className="pr-2">SKU</th>
                  <th className="pr-2">Price ₹</th><th className="pr-2">Was ₹</th><th className="pr-2">MRP ₹</th><th className="pr-2">Stock</th>
                  <th className="pr-2">Track</th><th className="pr-2">Live</th><th />
                </tr>
              </thead>
              <tbody className="align-top">
                {p.variants.map((v, i) => (
                  <tr key={v.id} className="border-t border-forest/10">
                    <td className="py-2 pr-2"><input aria-label="Measurement value" type="number" step="any" min="0" className={`${inputCls} w-20`} value={v.measurementValue} onChange={(e) => { const mv = Number(e.target.value); setVariant(i, { measurementValue: mv, label: formatMeasure(mv, v.unit) }); }} /></td>
                    <td className="pr-2">
                      <select aria-label="Unit" className={`${inputCls} w-24`} value={v.unit} onChange={(e) => { const u = e.target.value as MeasurementUnit; setVariant(i, { unit: u, label: formatMeasure(v.measurementValue, u) }); }}>
                        {UNITS.map((u) => <option key={u.id} value={u.id}>{u.id}</option>)}
                      </select>
                    </td>
                    <td className="pr-2"><input aria-label="Label" className={`${inputCls} w-24`} value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} /></td>
                    <td className="pr-2"><input aria-label="SKU" className={`${inputCls} w-40`} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value.toUpperCase() })} /></td>
                    <td className="pr-2"><input aria-label="Price" type="number" step="0.01" min="0" className={`${inputCls} w-24`} value={v.price} onChange={(e) => setVariant(i, { price: Number(e.target.value) })} /></td>
                    <td className="pr-2"><input aria-label="Compare-at price" type="number" step="0.01" min="0" className={`${inputCls} w-20`} value={v.compareAtPrice ?? ""} onChange={(e) => setVariant(i, { compareAtPrice: num(e.target.value) })} /></td>
                    <td className="pr-2"><input aria-label="MRP" type="number" step="0.01" min="0" className={`${inputCls} w-20`} value={v.mrp ?? ""} onChange={(e) => setVariant(i, { mrp: num(e.target.value) })} /></td>
                    <td className="pr-2"><input aria-label="Stock quantity" type="number" step="1" className={`${inputCls} w-20`} value={v.stockQuantity} onChange={(e) => setVariant(i, { stockQuantity: Math.trunc(Number(e.target.value)) })} /></td>
                    <td className="pr-2 pt-4"><input aria-label="Track inventory" type="checkbox" checked={v.trackInventory} onChange={(e) => setVariant(i, { trackInventory: e.target.checked })} /></td>
                    <td className="pr-2 pt-4"><input aria-label="Variant live" type="checkbox" checked={v.active} onChange={(e) => setVariant(i, { active: e.target.checked })} /></td>
                    <td className="pt-1.5">
                      <button type="button" disabled={p.variants.length === 1} onClick={() => set("variants", p.variants.filter((_, j) => j !== i))} className="p-2 text-ink/40 hover:text-brown disabled:opacity-30" aria-label="Remove variant"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink/45">&ldquo;Was ₹&rdquo; shows a strikethrough price: only use a genuine earlier price. Removed variants are deactivated, not deleted, so order history stays intact. Stock changes are logged.</p>
        </Panel>

        <Panel title="Photography">
          <ImageListEditor images={p.images} onChange={(images) => set("images", images)} />
          <p className="mt-3 text-xs text-ink/45">Until a photo is added, the pack illustration (right) is shown.</p>
        </Panel>

        <Panel title="Specifications" actions={<button type="button" onClick={() => set("specifications", [...p.specifications.filter((s) => !SPEC_TEMPLATES[p.productType].includes(s.label)), ...SPEC_TEMPLATES[p.productType].map((label) => p.specifications.find((s) => s.label === label) ?? { label, value: null })])} className="text-sm text-gold-deep hover:text-forest">Apply {p.productType} template</button>}>
          <div className="space-y-2">
            {p.specifications.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label="Specification name" className={`${inputCls} w-48`} value={s.label} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="Specification value" className={inputCls} placeholder="Leave empty if not yet confirmed" value={s.value ?? ""} onChange={(e) => set("specifications", p.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value || null } : x)))} />
                <button type="button" onClick={() => set("specifications", p.specifications.filter((_, j) => j !== i))} className="p-2 text-ink/40 hover:text-brown" aria-label="Remove specification"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => set("specifications", [...p.specifications, { label: "", value: null }])} className="flex items-center gap-1 text-sm text-gold-deep"><Plus className="h-4 w-4" /> Add row</button>
          </div>
          <p className="mt-3 text-xs text-ink/45">Only enter processing methods (cold pressed, kachi ghani…), origins or certifications that are verified for this exact product. Empty values show as &ldquo;To be confirmed&rdquo;.</p>
        </Panel>

        <Panel title="Food label information">
          <p className="mb-4 text-xs text-ink/55">Copy exactly from the verified product label. Only filled fields are displayed to shoppers.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {LABEL_FIELDS.map((f) => (
              <Field key={f.key} label={f.label} className={f.key === "ingredients" || f.key === "nutrition" ? "sm:col-span-2" : undefined}>
                <textarea className={textareaCls} rows={f.key === "nutrition" ? 4 : 2} value={p.label[f.key] ?? ""} onChange={(e) => set("label", { ...p.label, [f.key]: e.target.value || null })} />
              </Field>
            ))}
          </div>
        </Panel>

        <Panel title="Usage & storage">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="How to use" hint="One instruction per line"><textarea className={textareaCls} rows={4} value={p.usage.join("\n")} onChange={(e) => set("usage", lines(e.target.value))} /></Field>
            <Field label="Storage" hint="One instruction per line"><textarea className={textareaCls} rows={4} value={p.storage.join("\n")} onChange={(e) => set("storage", lines(e.target.value))} /></Field>
          </div>
        </Panel>

        <Panel title="Recommendations">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="You may also like" hint="Ctrl/⌘-click to choose several">
              <select multiple size={8} className={`${inputCls} h-auto`} value={p.relatedSlugs} onChange={(e) => set("relatedSlugs", Array.from(e.target.selectedOptions, (o) => o.value))}>
                {others.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
              </select>
            </Field>
            <Field label="Frequently bought together" hint="Up to 2 are shown">
              <select multiple size={8} className={`${inputCls} h-auto`} value={p.frequentlyBoughtWith} onChange={(e) => set("frequentlyBoughtWith", Array.from(e.target.selectedOptions, (o) => o.value).slice(0, 6))}>
                {others.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
              </select>
            </Field>
          </div>
        </Panel>

        {p.productType === "combo" && (
          <Panel title="What's inside (bundle)">
            <div className="space-y-2">
              {p.bundleItems.map((b, i) => {
                const prod = others.find((o) => o.slug === b.productSlug);
                return (
                  <div key={i} className="flex flex-wrap gap-2">
                    <select aria-label="Bundle product" className={`${inputCls} w-64`} value={b.productSlug} onChange={(e) => set("bundleItems", p.bundleItems.map((x, j) => (j === i ? { ...x, productSlug: e.target.value, variantId: null } : x)))}>
                      <option value="">Choose product</option>
                      {others.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
                    </select>
                    <select aria-label="Bundle size" className={`${inputCls} w-32`} value={b.variantId ?? ""} onChange={(e) => set("bundleItems", p.bundleItems.map((x, j) => (j === i ? { ...x, variantId: e.target.value || null } : x)))}>
                      <option value="">Any size</option>
                      {prod?.variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                    </select>
                    <input aria-label="Quantity" type="number" min={1} className={`${inputCls} w-20`} value={b.quantity} onChange={(e) => set("bundleItems", p.bundleItems.map((x, j) => (j === i ? { ...x, quantity: Math.max(1, Number(e.target.value)) } : x)))} />
                    <button type="button" onClick={() => set("bundleItems", p.bundleItems.filter((_, j) => j !== i))} className="p-2 text-ink/40 hover:text-brown" aria-label="Remove bundle item"><Trash2 className="h-4 w-4" /></button>
                  </div>
                );
              })}
              <button type="button" onClick={() => set("bundleItems", [...p.bundleItems, { productSlug: "", variantId: null, quantity: 1 }])} className="flex items-center gap-1 text-sm text-gold-deep"><Plus className="h-4 w-4" /> Add item</button>
            </div>
          </Panel>
        )}

        <Panel title="SEO">
          <div className="grid gap-4">
            <Field label="Page title" hint="Defaults to the product name"><input className={inputCls} maxLength={70} value={p.seo.title ?? ""} onChange={(e) => set("seo", { ...p.seo, title: e.target.value || undefined })} /></Field>
            <Field label="Meta description" hint="Defaults to the short description"><textarea className={textareaCls} rows={2} maxLength={170} value={p.seo.description ?? ""} onChange={(e) => set("seo", { ...p.seo, description: e.target.value || undefined })} /></Field>
          </div>
        </Panel>
      </div>

      <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <Panel title="Publish">
          <div className="space-y-2 text-sm">
            {([["active", "Live on the storefront"], ["featured", "Featured (homepage & menus)"], ["isNew", "Mark as new arrival"], ["isSample", "Sample data (shows a notice)"]] as const).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={p[k]} onChange={(e) => set(k, e.target.checked)} /> {label}</label>
            ))}
            <Field label="Sort order" className="pt-2"><input type="number" className={inputCls} value={p.sortOrder} onChange={(e) => set("sortOrder", Math.max(0, Math.trunc(Number(e.target.value))))} /></Field>
          </div>
          {result && <div className="mt-4"><Notice tone={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Notice></div>}
          <Button type="submit" variant="secondary" className="mt-4 w-full" disabled={pending}>{pending ? "Saving…" : isNew ? "Create product" : "Save changes"}</Button>
          {!isNew && (
            <div className="mt-3 flex justify-between text-xs">
              <button type="button" className="text-ink/60 hover:text-forest" onClick={() => start(async () => { const r = await setProductActiveAction(p.id, !p.active); setResult(r); if (r.ok) setP((x) => ({ ...x, active: !x.active })); })}>
                {p.active ? "Deactivate" : "Activate"}
              </button>
              <button type="button" className="text-brown hover:underline" onClick={() => { if (!window.confirm(`Delete “${p.name}” permanently? This can't be undone.`)) return; start(async () => { const r = await deleteProductAction(p.id); setResult(r); if (r.ok) router.replace("/admin/products"); }); }}>
                Delete permanently
              </button>
            </div>
          )}
        </Panel>

        <Panel title="Pack illustration">
          <div className="mx-auto aspect-[5/6] max-w-[220px] bg-parchment/60"><PackShot product={p} weightLabel={p.variants[0]?.label} idSuffix="-adm" /></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Style"><select className={inputCls} value={p.pack.style} onChange={(e) => set("pack", { ...p.pack, style: e.target.value as Product["pack"]["style"] })}>{STYLES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Tone"><select className={inputCls} value={p.pack.tone} onChange={(e) => set("pack", { ...p.pack, tone: e.target.value as Product["pack"]["tone"] })}>{TONES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Contents"><select className={inputCls} value={p.pack.content} onChange={(e) => set("pack", { ...p.pack, content: e.target.value as Product["pack"]["content"] })}>{CONTENTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Colour"><input type="color" className="h-10 w-full border border-forest/20" value={p.pack.fill} onChange={(e) => set("pack", { ...p.pack, fill: e.target.value })} /></Field>
            <Field label="Label line 1"><input className={inputCls} maxLength={24} value={p.pack.lines[0]} onChange={(e) => set("pack", { ...p.pack, lines: [e.target.value, p.pack.lines[1]] })} /></Field>
            <Field label="Label line 2"><input className={inputCls} maxLength={24} value={p.pack.lines[1]} onChange={(e) => set("pack", { ...p.pack, lines: [p.pack.lines[0], e.target.value] })} /></Field>
          </div>
        </Panel>
      </div>
    </form>
  );
}
