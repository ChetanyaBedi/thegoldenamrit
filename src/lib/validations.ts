import { z } from "zod";
import { MAX_QUANTITY_PER_LINE } from "@/lib/pricing";

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

const slug = z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Use lowercase letters, numbers and hyphens." });

/* ── Storefront ──────────────────────────────────────────────────────── */

export const cartLineSchema = z.object({
  productSlug: z.string().min(1).max(100),
  variantId: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_LINE),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, { error: "Please enter your full name." }).max(80),
  email: z.email({ error: "Please enter a valid email address." }).max(120),
  phone: z.string().trim().regex(/^(?:\+?91[\s-]?)?[6-9]\d{9}$/, { error: "Enter a valid 10-digit Indian mobile number." }),
});

export const addressSchema = z.object({
  address: z.string().trim().min(8, { error: "Please enter your full delivery address." }).max(250),
  city: z.string().trim().min(2, { error: "Please enter your city." }).max(60),
  state: z.enum(INDIAN_STATES, { error: "Please select your state." }),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, { error: "Enter a valid 6-digit PIN code." }),
});

export const checkoutFormSchema = customerSchema.extend(addressSchema.shape).extend({
  notes: z.string().trim().max(500, { error: "Please keep order notes under 500 characters." }).optional().default(""),
});
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const checkoutRequestSchema = z.object({
  customer: checkoutFormSchema,
  items: z.array(cartLineSchema).min(1, { error: "Your cart is empty." }).max(40),
  paymentMethod: z.enum(["razorpay", "cod", "test"]),
  couponCode: z.string().trim().max(40).optional().nullable(),
});
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const couponCheckSchema = z.object({
  code: z.string().trim().min(1).max(40),
  items: z.array(cartLineSchema).min(1).max(40),
  email: z.string().trim().max(120).optional(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.uuid(),
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/i),
});

export const newsletterSchema = z.object({
  email: z.email({ error: "Please enter a valid email address." }).max(120),
});

export const reviewSchema = z.object({
  productSlug: z.string().min(1).max(100),
  orderNumber: z.string().trim().min(4).max(40),
  email: z.email({ error: "Enter the email used for the order." }),
  name: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional().default(""),
  body: z.string().trim().min(10, { error: "Please write at least a sentence." }).max(1500),
});

export function normalisePhone(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

/* ── Admin ───────────────────────────────────────────────────────────── */

const nullableText = (max: number) =>
  z.string().trim().max(max).nullable().transform((v) => (v ? v : null));
const image = z.object({ src: z.string().trim().min(1).max(500), alt: z.string().trim().max(200) });

export const variantInputSchema = z.object({
  id: z.string().trim().min(1).max(120),
  sku: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(40),
  measurementValue: z.number().positive().max(100000),
  unit: z.enum(["g", "kg", "ml", "l", "pcs", "pack"]),
  price: z.number().min(0).max(1_000_000),
  compareAtPrice: z.number().min(0).max(1_000_000).nullable(),
  mrp: z.number().min(0).max(1_000_000).nullable(),
  stockQuantity: z.number().int().min(-100000).max(1_000_000),
  trackInventory: z.boolean(),
  image: image.nullable(),
  active: z.boolean(),
});

export const productInputSchema = z.object({
  id: z.string().trim().min(1).max(100),
  slug,
  name: z.string().trim().min(2).max(120),
  categoryId: z.string().min(1),
  subcategoryId: z.string().nullable(),
  productType: z.enum(["hing", "ground-spice", "blended-masala", "whole-spice", "seed", "oil", "combo"]),
  tagline: z.string().trim().max(120),
  shortDescription: z.string().trim().max(300),
  description: z.array(z.string().trim().min(1).max(2000)).max(10),
  images: z.array(image).max(12),
  pack: z.object({
    style: z.enum(["tin", "jar", "pouch", "carton", "bottle", "giftbox"]),
    tone: z.enum(["forest", "brown", "gold", "sage", "terracotta", "amber", "ivory"]),
    content: z.enum(["powder", "seeds", "pods", "resin", "leaves", "sticks", "liquid", "none"]),
    fill: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    lines: z.tuple([z.string().max(24), z.string().max(24)]),
  }),
  specifications: z.array(z.object({ label: z.string().trim().min(1).max(60), value: nullableText(200) })).max(20),
  label: z.object({
    ingredients: nullableText(1000), allergens: nullableText(500), netQuantityNote: nullableText(200),
    manufacturer: nullableText(400), packer: nullableText(400), fssaiLicence: nullableText(40),
    countryOfOrigin: nullableText(80), bestBefore: nullableText(200), batchInfo: nullableText(200),
    manufacturingDate: nullableText(200), nutrition: nullableText(1500), customerCare: nullableText(400),
  }),
  usage: z.array(z.string().trim().min(1).max(500)).max(10),
  storage: z.array(z.string().trim().min(1).max(500)).max(10),
  highlights: z.array(z.string().trim().min(1).max(40)).max(8),
  variants: z.array(variantInputSchema).min(1, { error: "Add at least one variant." }).max(20),
  featured: z.boolean(),
  isNew: z.boolean(),
  active: z.boolean(),
  isSample: z.boolean(),
  relatedSlugs: z.array(z.string()).max(12),
  frequentlyBoughtWith: z.array(z.string()).max(6),
  bundleItems: z.array(z.object({ productSlug: z.string(), variantId: z.string().nullable(), quantity: z.number().int().min(1).max(50) })).max(20),
  seo: z.object({ title: z.string().trim().max(70).optional(), description: z.string().trim().max(170).optional() }),
  sortOrder: z.number().int().min(0).max(100000),
});

export const categoryInputSchema = z.object({
  id: slug,
  name: z.string().trim().min(2).max(60),
  shortName: z.string().trim().min(2).max(30),
  tagline: z.string().trim().max(120),
  description: z.string().trim().max(400),
  story: z.array(z.string().trim().min(1).max(2000)).max(6),
  accent: z.enum(["gold", "terracotta", "amber", "botanical", "sage", "forest"]),
  art: z.enum(["hing", "spices", "oils", "whole-spices", "essentials", "combos"]),
  image: image.nullable(),
  subcategories: z.array(z.object({ id: slug, name: z.string().trim().min(1).max(60) })).max(20),
  sortOrder: z.number().int().min(0).max(1000),
  active: z.boolean(),
  seo: z.object({ title: z.string().trim().max(70).optional(), description: z.string().trim().max(170).optional() }),
});

export const couponInputSchema = z
  .object({
    code: z.string().trim().min(3).max(30).regex(/^[A-Z0-9_-]+$/, { error: "Use capital letters, numbers, - or _." }),
    description: nullableText(200),
    type: z.enum(["percent", "fixed"]),
    value: z.number().positive().max(100000),
    maxDiscount: z.number().positive().nullable(),
    minOrder: z.number().min(0).nullable(),
    categoryIds: z.array(z.string()).max(20),
    productSlugs: z.array(z.string()).max(50),
    startsAt: z.string().nullable(),
    expiresAt: z.string().nullable(),
    usageLimit: z.number().int().positive().nullable(),
    perCustomerLimit: z.number().int().positive().nullable(),
    active: z.boolean(),
  })
  .refine((c) => c.type !== "percent" || c.value <= 100, { error: "A percentage cannot exceed 100.", path: ["value"] });

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .transform((v) => v || null)
  .refine((v) => v === null || /^https?:\/\//.test(v) || v.startsWith("/"), { error: "Enter a full URL (https://…) or a site path (/…)." });

export const settingsInputSchema = z.object({
  announcement: z.object({ enabled: z.boolean(), text: z.string().trim().max(120), href: optionalUrl }),
  contact: z.object({
    email: z.union([z.email(), z.literal("")]).transform((v) => v || null),
    phone: nullableText(30),
    whatsapp: z.string().trim().max(20).transform((v) => v.replace(/\D/g, "") || null),
    address: nullableText(300),
    hours: nullableText(100),
  }),
  social: z.array(z.object({ label: z.enum(["Instagram", "Facebook", "YouTube", "X", "LinkedIn"]), href: optionalUrl })).max(5),
  legalName: nullableText(120),
  promoBanner: z.lazy(() => promoBannerSchema),
});

export const adminUserInputSchema = z.object({
  email: z.email(),
  name: z.string().trim().min(2).max(60),
  role: z.enum(["owner", "manager", "staff"]),
  password: z.string().min(12, { error: "Use at least 12 characters." }).max(200),
});

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Use lowercase letters, numbers and hyphens only." });
const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: "Use a 6-digit hex colour, e.g. #E2A93B." });
const lines = (max: number) => z.array(z.string().trim().min(1).max(400)).min(1).max(max);

export const recipeInputSchema = z.object({
  originalSlug: z.string().nullable(),
  recipe: z.object({
    slug: slugSchema,
    title: z.string().trim().min(2).max(80),
    description: z.string().trim().min(10).max(300),
    approxMinutes: z.number().int().min(1).max(1440),
    serves: z.string().trim().min(1).max(20),
    art: z.object({ food: hexColour, foodDeep: hexColour, garnish: z.enum(["coriander", "curry-leaf", "chilli", "cumin"]) }),
    image: z.object({ src: z.string().trim().min(1).max(500), alt: z.string().trim().min(1).max(200) }).optional(),
    products: z.array(slugSchema).max(12),
    hingTip: z.string().trim().min(5).max(300),
    ingredients: lines(40),
    steps: lines(30),
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(10000),
  }),
});

const bannerText = (max: number) => z.string().trim().max(max);
export const promoBannerSchema = z.object({
  enabled: z.boolean(),
  eyebrow: bannerText(40),
  title: bannerText(80),
  text: bannerText(240),
  ctaLabel: bannerText(30),
  href: optionalUrl,
  image: z.object({ src: z.string().trim().min(1).max(500), alt: z.string().trim().max(200) }).nullable(),
});
