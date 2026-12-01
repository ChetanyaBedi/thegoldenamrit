import { jsonError, readJson } from "@/lib/api";
import { isDatabaseConfigured } from "@/lib/db";
import { addSubscriber } from "@/lib/repos/content";
import { newsletterSchema } from "@/lib/validations";

/**
 * POST /api/newsletter
 * Saves the subscriber in the database (newsletter_subscribers) and/or forwards to
 * NEWSLETTER_WEBHOOK_URL. With neither configured it answers 503 and the form says so honestly.
 */
export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(400, "Please enter a valid email address.");
  const { email } = parsed.data;
  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;

  if (!isDatabaseConfigured() && !webhook) {
    return jsonError(503, "Our newsletter isn't open for sign-ups just yet. Please check back soon.");
  }
  try {
    if (isDatabaseConfigured()) await addSubscriber(email);
    if (webhook) {
      const res = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, source: "website" }), cache: "no-store" });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[newsletter]", err);
    return jsonError(502, "We couldn't save your sign-up. Please try again later.");
  }
}
