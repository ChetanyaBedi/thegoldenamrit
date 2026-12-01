"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteRecipeAction, importStarterRecipesAction, saveRecipeAction, setRecipeActiveAction, type ActionResult } from "@/app/admin/actions";
import { ImageListEditor } from "@/components/admin/ImageListEditor";
import { Field, inputCls, Notice, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { DishArt } from "@/components/visuals/DishArt";
import type { Recipe } from "@/data/recipes";

const GARNISHES: Recipe["art"]["garnish"][] = ["coriander", "curry-leaf", "chilli", "cumin"];
const toLines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function Result({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return result.ok ? <Notice>{result.message ?? "Saved."}</Notice> : <Notice tone="error">{result.error}</Notice>;
}

export function RecipeEditor({
  initial,
  isNew,
  products,
}: {
  initial: Recipe;
  isNew: boolean;
  products: { slug: string; name: string; category: string }[];
}) {
  const router = useRouter();
  const [r, setR] = useState(initial);
  const [ingredients, setIngredients] = useState(initial.ingredients.join("\n"));
  const [steps, setSteps] = useState(initial.steps.join("\n"));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const set = (patch: Partial<Recipe>) => setR((prev) => ({ ...prev, ...patch }));
  const fe = (key: string) => (result && !result.ok ? result.fieldErrors?.[`recipe.${key}`]?.[0] : undefined);

  const save = () =>
    start(async () => {
      const payload: Recipe = { ...r, ingredients: toLines(ingredients), steps: toLines(steps) };
      const res = await saveRecipeAction(JSON.stringify({ originalSlug: isNew ? null : initial.slug, recipe: payload }));
      setResult(res);
      if (res.ok && res.id && (isNew || res.id !== initial.slug)) router.replace(`/admin/recipes/${res.id}`);
      else if (res.ok) router.refresh();
    });

  const remove = () =>
    start(async () => {
      if (!window.confirm(`Delete "${initial.title}" permanently? This cannot be undone.`)) return;
      const res = await deleteRecipeAction(initial.slug);
      if (res.ok) router.replace("/admin/recipes");
      else setResult(res);
    });

  const byCategory = products.reduce<Record<string, typeof products>>((acc, p) => ((acc[p.category] ??= []).push(p), acc), {});

  return (
    <form
      className="grid gap-6 xl:grid-cols-[1.5fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="space-y-6">
        <div className="grid gap-4 border border-forest/10 bg-ivory p-6 sm:grid-cols-2">
          <Field label="Title" error={fe("title")}><input className={inputCls} value={r.title} onChange={(e) => set({ title: e.target.value })} required /></Field>
          <Field label="Slug (URL)" hint="/recipes/<slug>" error={fe("slug")}>
            <input className={inputCls} value={r.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} required />
          </Field>
          <Field label="Short description" className="sm:col-span-2" error={fe("description")}>
            <textarea className={textareaCls} rows={2} value={r.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <Field label="Approx. total time (minutes)" error={fe("approxMinutes")}>
            <input type="number" min={1} className={inputCls} value={r.approxMinutes} onChange={(e) => set({ approxMinutes: Number(e.target.value) })} />
          </Field>
          <Field label="Serves" hint="e.g. 3–4" error={fe("serves")}><input className={inputCls} value={r.serves} onChange={(e) => set({ serves: e.target.value })} /></Field>
          <Field label="Cooking tip" hint="Shown as the highlighted &ldquo;hing moment&rdquo;" className="sm:col-span-2" error={fe("hingTip")}>
            <textarea className={textareaCls} rows={2} value={r.hingTip} onChange={(e) => set({ hingTip: e.target.value })} />
          </Field>
        </div>

        <div className="grid gap-4 border border-forest/10 bg-ivory p-6 sm:grid-cols-2">
          <Field label="Ingredients" hint="One per line" error={fe("ingredients")}>
            <textarea className={textareaCls} rows={12} value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
          </Field>
          <Field label="Method" hint="One step per line" error={fe("steps")}>
            <textarea className={textareaCls} rows={12} value={steps} onChange={(e) => setSteps(e.target.value)} />
          </Field>
        </div>

        <fieldset className="border border-forest/10 bg-ivory p-6">
          <legend className="px-1 font-display text-xl text-forest">Products used (&ldquo;Cook it with&rdquo;)</legend>
          <div className="mt-2 grid gap-5 sm:grid-cols-2">
            {Object.entries(byCategory).map(([cat, list]) => (
              <div key={cat}>
                <p className="eyebrow mb-2 text-[0.6rem] text-ink/55">{cat}</p>
                <ul className="space-y-1.5">
                  {list.map((p) => (
                    <li key={p.slug}>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={r.products.includes(p.slug)}
                          onChange={(e) => set({ products: e.target.checked ? [...r.products, p.slug] : r.products.filter((s) => s !== p.slug) })}
                        />
                        {p.name}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="space-y-6">
        <div className="border border-forest/10 bg-ivory p-6">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={r.active ?? true} onChange={(e) => set({ active: e.target.checked })} /> Visible on the storefront</label>
          <Field label="Sort order" hint="Lower numbers appear first" className="mt-4">
            <input type="number" min={0} className={inputCls} value={r.sortOrder ?? 100} onChange={(e) => set({ sortOrder: Number(e.target.value) })} />
          </Field>
        </div>

        <div className="border border-forest/10 bg-ivory p-6">
          <p className="eyebrow mb-3 text-[0.6rem] text-ink/60">Photo</p>
          <ImageListEditor max={1} images={r.image ? [r.image] : []} onChange={(imgs) => set({ image: imgs[0] })} />
          <p className="mt-4 text-xs text-ink/55">Without a photo, this illustration is shown:</p>
          <div className="mx-auto mt-3 aspect-square w-48"><DishArt recipe={r} /></div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Field label="Colour" error={fe("art.food")}><input type="color" className="h-10 w-full" value={r.art.food} onChange={(e) => set({ art: { ...r.art, food: e.target.value } })} /></Field>
            <Field label="Shade" error={fe("art.foodDeep")}><input type="color" className="h-10 w-full" value={r.art.foodDeep} onChange={(e) => set({ art: { ...r.art, foodDeep: e.target.value } })} /></Field>
            <Field label="Garnish">
              <select className={inputCls} value={r.art.garnish} onChange={(e) => set({ art: { ...r.art, garnish: e.target.value as Recipe["art"]["garnish"] } })}>
                {GARNISHES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </Field>
          </div>
        </div>

        <div className="space-y-3">
          <Result result={result} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Saving…" : isNew ? "Create recipe" : "Save recipe"}</Button>
            {!isNew && (
              <Button type="button" variant="ghost" onClick={remove} disabled={pending} className="text-brown">
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

export function RecipeVisibilityToggle({ slug, active }: { slug: string; active: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => { await setRecipeActiveAction(slug, !active); router.refresh(); })}
      className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep hover:text-forest disabled:opacity-50"
    >
      {active ? "Hide" : "Show"}
    </button>
  );
}

export function ImportStarterRecipes() {
  const router = useRouter();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="space-y-3">
      <Button type="button" variant="secondary" size="sm" disabled={pending} onClick={() => start(async () => { const r = await importStarterRecipesAction(); setResult(r); router.refresh(); })}>
        {pending ? "Importing…" : "Import starter recipes"}
      </Button>
      <Result result={result} />
    </div>
  );
}
