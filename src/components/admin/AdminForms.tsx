"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createUserAction,
  saveCouponAction,
  saveSettingsAction,
  setCouponActiveAction,
  setReviewStatusAction,
  setUserActiveAction,
  type ActionResult,
} from "@/app/admin/actions";
import { ImageListEditor } from "@/components/admin/ImageListEditor";
import { Field, inputCls, Notice, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import type { EditableSettings } from "@/config/site";

function useAction() {
  const router = useRouter();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      setResult(r);
      if (r.ok) {
        after?.();
        router.refresh();
      }
    });
  return { result, pending, run };
}

const Result = ({ result }: { result: ActionResult | null }) =>
  result ? <Notice tone={result.ok ? "ok" : "error"}>{result.ok ? (result.message ?? "Saved.") : result.error}</Notice> : null;

/* ── Coupons ─────────────────────────────────────────────────────────── */

const emptyCoupon = { code: "", description: "", type: "percent", value: "10", maxDiscount: "", minOrder: "", categoryIds: [] as string[], productSlugs: "", startsAt: "", expiresAt: "", usageLimit: "", perCustomerLimit: "", active: true };

export function CouponForm({ categories }: { categories: { id: string; name: string }[] }) {
  const { result, pending, run } = useAction();
  const [c, setC] = useState(emptyCoupon);
  const n = (v: string) => (v.trim() === "" ? null : Number(v));
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () =>
            saveCouponAction(
              JSON.stringify({
                code: c.code,
                description: c.description,
                type: c.type,
                value: Number(c.value),
                maxDiscount: n(c.maxDiscount),
                minOrder: n(c.minOrder),
                categoryIds: c.categoryIds,
                productSlugs: c.productSlugs.split(",").map((s) => s.trim()).filter(Boolean),
                startsAt: c.startsAt ? new Date(c.startsAt).toISOString() : null,
                expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString() : null,
                usageLimit: n(c.usageLimit),
                perCustomerLimit: n(c.perCustomerLimit),
                active: c.active,
              }),
            ),
          () => setC(emptyCoupon),
        );
      }}
    >
      <Field label="Code"><input className={inputCls} required value={c.code} onChange={(e) => setC({ ...c, code: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder="WELCOME10" /></Field>
      <Field label="Description (internal)"><input className={inputCls} value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} /></Field>
      <Field label="Type">
        <select className={inputCls} value={c.type} onChange={(e) => setC({ ...c, type: e.target.value })}>
          <option value="percent">Percentage off</option>
          <option value="fixed">Fixed amount off (₹)</option>
        </select>
      </Field>
      <Field label={c.type === "percent" ? "Percent" : "Amount (₹)"}><input type="number" min="1" step="0.01" className={inputCls} required value={c.value} onChange={(e) => setC({ ...c, value: e.target.value })} /></Field>
      {c.type === "percent" && <Field label="Maximum discount (₹)" hint="Optional cap"><input type="number" min="1" className={inputCls} value={c.maxDiscount} onChange={(e) => setC({ ...c, maxDiscount: e.target.value })} /></Field>}
      <Field label="Minimum order (₹)" hint="Optional"><input type="number" min="0" className={inputCls} value={c.minOrder} onChange={(e) => setC({ ...c, minOrder: e.target.value })} /></Field>
      <Field label="Only for categories" hint="None selected = whole cart">
        <select multiple size={4} className={`${inputCls} h-auto`} value={c.categoryIds} onChange={(e) => setC({ ...c, categoryIds: Array.from(e.target.selectedOptions, (o) => o.value) })}>
          {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
        </select>
      </Field>
      <Field label="Only for product slugs" hint="Comma separated, optional"><input className={inputCls} value={c.productSlugs} onChange={(e) => setC({ ...c, productSlugs: e.target.value })} /></Field>
      <Field label="Starts"><input type="datetime-local" className={inputCls} value={c.startsAt} onChange={(e) => setC({ ...c, startsAt: e.target.value })} /></Field>
      <Field label="Expires"><input type="datetime-local" className={inputCls} value={c.expiresAt} onChange={(e) => setC({ ...c, expiresAt: e.target.value })} /></Field>
      <Field label="Total uses allowed" hint="Optional"><input type="number" min="1" className={inputCls} value={c.usageLimit} onChange={(e) => setC({ ...c, usageLimit: e.target.value })} /></Field>
      <Field label="Uses per customer" hint="Optional (by email)"><input type="number" min="1" className={inputCls} value={c.perCustomerLimit} onChange={(e) => setC({ ...c, perCustomerLimit: e.target.value })} /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={c.active} onChange={(e) => setC({ ...c, active: e.target.checked })} /> Active</label>
      <div className="space-y-3 sm:col-span-2">
        <Result result={result} />
        <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Saving…" : "Save coupon"}</Button>
      </div>
    </form>
  );
}

export function CouponToggle({ code, active }: { code: string; active: boolean }) {
  const { pending, run } = useAction();
  return (
    <button type="button" disabled={pending} onClick={() => run(() => setCouponActiveAction(code, !active))} className="text-xs text-gold-deep underline">
      {active ? "Disable" : "Enable"}
    </button>
  );
}

/* ── Reviews ─────────────────────────────────────────────────────────── */

export function ReviewActions({ id, status }: { id: string; status: string }) {
  const { pending, run, result } = useAction();
  return (
    <div className="flex items-center gap-3 text-xs">
      {status !== "approved" && <button type="button" disabled={pending} onClick={() => run(() => setReviewStatusAction(id, "approved"))} className="text-forest underline">Approve</button>}
      {status !== "rejected" && <button type="button" disabled={pending} onClick={() => run(() => setReviewStatusAction(id, "rejected"))} className="text-brown underline">Reject</button>}
      {result && !result.ok && <span className="text-brown">{result.error}</span>}
    </div>
  );
}

/* ── Content settings ────────────────────────────────────────────────── */

export function SettingsForm({ initial }: { initial: EditableSettings }) {
  const { result, pending, run } = useAction();
  const [s, setS] = useState(initial);
  const contact = (k: keyof EditableSettings["contact"], v: string) => setS({ ...s, contact: { ...s.contact, [k]: v || null } });
  const banner = (patch: Partial<EditableSettings["promoBanner"]>) => setS({ ...s, promoBanner: { ...s.promoBanner, ...patch } });
  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        run(() =>
          saveSettingsAction(
            JSON.stringify({
              ...s,
              announcement: { ...s.announcement, href: s.announcement.href ?? "" },
              contact: { email: s.contact.email ?? "", phone: s.contact.phone ?? "", whatsapp: s.contact.whatsapp ?? "", address: s.contact.address ?? "", hours: s.contact.hours ?? "" },
              social: s.social.map((x) => ({ ...x, href: x.href ?? "" })),
              legalName: s.legalName ?? "",
              promoBanner: { ...s.promoBanner, href: s.promoBanner.href ?? "" },
            }),
          ),
        );
      }}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-display text-2xl text-forest">Announcement bar</legend>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={s.announcement.enabled} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, enabled: e.target.checked } })} /> Show the announcement bar</label>
        <Field label="Text"><input className={inputCls} maxLength={120} value={s.announcement.text} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, text: e.target.value } })} /></Field>
        <Field label="Link" hint="e.g. /shop/oils (optional)"><input className={inputCls} value={s.announcement.href ?? ""} onChange={(e) => setS({ ...s, announcement: { ...s.announcement, href: e.target.value || null } })} /></Field>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-display text-2xl text-forest">Homepage &amp; shop banner</legend>
        <p className="text-xs text-ink/55 sm:col-span-2">An editorial banner shown below the categories on the homepage and at the top of the shop. Use it for genuine launches or collections only. Leave it off when there is nothing real to announce.</p>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={s.promoBanner.enabled} onChange={(e) => banner({ enabled: e.target.checked })} /> Show the banner</label>
        <Field label="Eyebrow" hint="Short label, e.g. New in the collection"><input className={inputCls} maxLength={40} value={s.promoBanner.eyebrow} onChange={(e) => banner({ eyebrow: e.target.value })} /></Field>
        <Field label="Title"><input className={inputCls} maxLength={80} value={s.promoBanner.title} onChange={(e) => banner({ title: e.target.value })} /></Field>
        <Field label="Text" className="sm:col-span-2"><textarea className={textareaCls} rows={2} maxLength={240} value={s.promoBanner.text} onChange={(e) => banner({ text: e.target.value })} /></Field>
        <Field label="Button label"><input className={inputCls} maxLength={30} value={s.promoBanner.ctaLabel} onChange={(e) => banner({ ctaLabel: e.target.value })} /></Field>
        <Field label="Button link" hint="e.g. /shop/combos"><input className={inputCls} value={s.promoBanner.href ?? ""} onChange={(e) => banner({ href: e.target.value || null })} /></Field>
        <div className="sm:col-span-2">
          <p className="eyebrow mb-2 text-[0.6rem] text-ink/60">Banner image (optional)</p>
          <ImageListEditor max={1} images={s.promoBanner.image ? [s.promoBanner.image] : []} onChange={(imgs) => banner({ image: imgs[0] ?? null })} />
        </div>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-display text-2xl text-forest">Contact & support</legend>
        <Field label="Email"><input type="email" className={inputCls} value={s.contact.email ?? ""} onChange={(e) => contact("email", e.target.value)} /></Field>
        <Field label="Phone"><input className={inputCls} value={s.contact.phone ?? ""} onChange={(e) => contact("phone", e.target.value)} /></Field>
        <Field label="WhatsApp number" hint="Digits with country code, e.g. 9198XXXXXXXX"><input className={inputCls} inputMode="numeric" value={s.contact.whatsapp ?? ""} onChange={(e) => contact("whatsapp", e.target.value)} /></Field>
        <Field label="Support hours"><input className={inputCls} value={s.contact.hours ?? ""} onChange={(e) => contact("hours", e.target.value)} /></Field>
        <Field label="Business address" className="sm:col-span-2"><textarea className={textareaCls} rows={2} value={s.contact.address ?? ""} onChange={(e) => contact("address", e.target.value)} /></Field>
        <Field label="Registered business name" hint="Shown in the footer copyright line" className="sm:col-span-2"><input className={inputCls} value={s.legalName ?? ""} onChange={(e) => setS({ ...s, legalName: e.target.value || null })} /></Field>
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-display text-2xl text-forest">Social links</legend>
        {s.social.map((link, i) => (
          <Field key={link.label} label={link.label}>
            <input className={inputCls} placeholder="https://…" value={link.href ?? ""} onChange={(e) => setS({ ...s, social: s.social.map((x, j) => (j === i ? { ...x, href: e.target.value || null } : x)) })} />
          </Field>
        ))}
      </fieldset>
      <div className="space-y-3">
        <Result result={result} />
        <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Saving…" : "Save content"}</Button>
      </div>
    </form>
  );
}

/* ── Admin users ─────────────────────────────────────────────────────── */

export function UserForm() {
  const { result, pending, run } = useAction();
  const blank = { email: "", name: "", role: "staff", password: "" };
  const [u, setU] = useState(blank);
  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => createUserAction(JSON.stringify(u)), () => setU(blank)); }}>
      <Field label="Name"><input className={inputCls} required value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} /></Field>
      <Field label="Email"><input type="email" className={inputCls} required value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} /></Field>
      <Field label="Role" hint="Staff: orders only · Manager: catalogue, coupons, content · Owner: everything">
        <select className={inputCls} value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}>
          <option value="staff">Staff</option><option value="manager">Manager</option><option value="owner">Owner</option>
        </select>
      </Field>
      <Field label="Temporary password" hint="At least 12 characters"><input type="password" autoComplete="new-password" className={inputCls} required minLength={12} value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} /></Field>
      <div className="space-y-3 sm:col-span-2">
        <Result result={result} />
        <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Creating…" : "Create user"}</Button>
      </div>
    </form>
  );
}

export function UserToggle({ id, active }: { id: string; active: boolean }) {
  const { pending, run, result } = useAction();
  return (
    <span className="text-xs">
      <button type="button" disabled={pending} onClick={() => run(() => setUserActiveAction(id, !active))} className="text-gold-deep underline">{active ? "Deactivate" : "Reactivate"}</button>
      {result && !result.ok && <span className="ml-2 text-brown">{result.error}</span>}
    </span>
  );
}
