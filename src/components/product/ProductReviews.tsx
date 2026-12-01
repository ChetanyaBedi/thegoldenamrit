import { BadgeCheck, Star } from "lucide-react";
import { ReviewForm } from "@/components/product/ReviewForm";
import { Container } from "@/components/ui/Container";
import type { Review } from "@/types/payment";

function Stars({ rating, label }: { rating: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ?? `${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden className={i < Math.round(rating) ? "h-4 w-4 fill-gold text-gold" : "h-4 w-4 text-gold/40"} />
      ))}
    </span>
  );
}

/** Only approved reviews from verified purchases are shown. Nothing is fabricated. */
export function ProductReviews({ productSlug, productName, reviews, canCollect }: { productSlug: string; productName: string; reviews: Review[]; canCollect: boolean }) {
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return (
    <section aria-labelledby="reviews-title" className="border-t border-forest/10 py-16">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 id="reviews-title" className="text-3xl text-forest sm:text-4xl">Customer reviews</h2>
          {reviews.length > 0 ? (
            <p className="mt-3 flex items-center gap-3 text-ink/70">
              <Stars rating={avg} label={`Average rating ${avg.toFixed(1)} out of 5`} /> {avg.toFixed(1)} · {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </p>
          ) : (
            <p className="mt-3 text-ink/60">No reviews yet. Reviews appear here once verified customers share them.</p>
          )}
          {canCollect && <ReviewForm productSlug={productSlug} productName={productName} />}
        </div>
        {reviews.length > 0 && (
          <ul className="divide-y divide-forest/10 border-y border-forest/10">
            {reviews.map((r) => (
              <li key={r.id} className="py-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars rating={r.rating} />
                  {r.title && <p className="font-display text-xl text-forest">{r.title}</p>}
                </div>
                <p className="mt-2 leading-relaxed text-ink/75">{r.body}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-ink/55">
                  {r.customerName}
                  {r.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-forest"><BadgeCheck className="h-3.5 w-3.5" /> Verified purchase</span>
                  )}
                  · {new Date(r.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
