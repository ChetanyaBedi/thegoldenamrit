import Link from "next/link";
import { ReviewActions } from "@/components/admin/AdminForms";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { listReviews } from "@/lib/repos/content";

export const metadata = { title: "Reviews" };

export default async function AdminReviews({ searchParams }: PageProps<"/admin/reviews">) {
  await requireAdmin("manageReviews");
  const sp = await searchParams;
  const status = sp.status === "approved" || sp.status === "rejected" || sp.status === "pending" ? sp.status : undefined;
  const reviews = await listReviews(status ?? "pending");
  return (
    <>
      <PageHeader title="Reviews" description="Only verified buyers can submit reviews. Approved reviews appear on product pages." />
      <nav className="mb-5 flex gap-4 text-sm">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <Link key={s} href={`/admin/reviews?status=${s}`} className={(status ?? "pending") === s ? "font-semibold text-forest underline" : "text-ink/60"}>{s}</Link>
        ))}
      </nav>
      {reviews.length === 0 ? <p className="text-sm text-ink/60">Nothing here.</p> : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="border border-forest/10 bg-ivory p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm"><strong>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</strong> {r.title && <span className="font-semibold">{r.title}</span>} on <Link href={`/product/${r.productSlug}`} target="_blank" className="underline">{r.productSlug}</Link></p>
                <StatusPill status={r.status} />
              </div>
              <p className="mt-2 text-sm text-ink/75">{r.body}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                <span>{r.customerName} · {new Date(r.createdAt).toLocaleDateString("en-IN")} {r.verifiedPurchase && "· verified purchase"}</span>
                <ReviewActions id={r.id} status={r.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
