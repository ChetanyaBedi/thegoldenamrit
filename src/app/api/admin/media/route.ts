import { jsonError } from "@/lib/api";
import { assertAdmin, AuthError } from "@/lib/auth";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, saveMedia } from "@/lib/repos/content";

/** POST /api/admin/media — image upload for products/categories. Managers and owners only. */
export async function POST(request: Request) {
  try {
    await assertAdmin("manageCatalog");
  } catch (err) {
    return jsonError(err instanceof AuthError ? 401 : 500, err instanceof Error ? err.message : "Unauthorised");
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return jsonError(400, "Choose an image to upload.");
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return jsonError(415, "Upload a JPEG, PNG, WebP or AVIF image.");
  if (file.size > MAX_UPLOAD_BYTES) return jsonError(413, "Images must be 4 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  // Basic signature check so a renamed non-image can't be stored.
  const sig = bytes.subarray(0, 12).toString("hex");
  const looksLikeImage = sig.startsWith("ffd8ff") || sig.startsWith("89504e47") || sig.includes("57454250") || sig.includes("66747970");
  if (!looksLikeImage) return jsonError(415, "That file doesn't look like an image.");
  const id = await saveMedia({ name: file.name, type: file.type, bytes });
  return Response.json({ url: `/api/media/${id}` }, { status: 201 });
}
