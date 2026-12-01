<<<<<<< HEAD
# The Golden Amrit — Premium Indian Kitchen Essentials

A production-oriented D2C store for **The Golden Amrit**: hing (the flagship), spices and masalas,
traditional cooking oils, whole spices, kitchen essentials, and combos and gift boxes. It has a
PostgreSQL catalogue, a secure admin dashboard, Razorpay payments, coupons, inventory tracking and
order management.

> **Status:** the code is built and tested (see [Testing](#testing)). Every **business fact** is a
> clearly labelled **placeholder**: products, prices, stock, contact details, policies, testimonials
> and food-label data such as FSSAI, MRP, ingredients and allergens. Nothing has been invented. Work
> through the [Launch checklist](#launch-checklist) before going live.

---

## Contents

1. [Technology](#technology)
2. [Quick start (no setup)](#quick-start-no-setup)
3. [Full setup with database & admin](#full-setup-with-database--admin)
4. [Environment variables](#environment-variables)
5. [Admin dashboard](#admin-dashboard)
6. [Razorpay payments](#razorpay-payments)
7. [Catalogue, variants & food-label data](#catalogue-variants--food-label-data)
8. [Coupons, shipping & COD](#coupons-shipping--cod)
9. [Images & hero video](#images--hero-video)
10. [Project structure](#project-structure)
11. [Deployment (Vercel)](#deployment-vercel)
12. [Testing](#testing)
13. [Launch checklist](#launch-checklist)
14. [Known limitations](#known-limitations)

---

## Technology

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript |
| Styling | Tailwind CSS v4 (tokens in `src/app/globals.css`, compiled by `@tailwindcss/turbopack`, so there's no `postcss.config.mjs`) |
| Motion | Framer Motion for the UI, GSAP for the hero tadka timeline; both respect `prefers-reduced-motion` |
| Data | PostgreSQL via `pg`, with SQL migrations in `db/migrations` |
| Validation | Zod, shared by the browser and the server |
| Payments | Razorpay Orders API + Checkout.js; server-side signature verification and webhooks |
| Auth | Built-in: scrypt password hashes, HMAC-signed httpOnly session cookies, role permissions |
| Fonts | Cormorant Garamond and Manrope, self-hosted (SIL OFL) |

Requires **Node.js 20.9+** (tested on Node 22).

---

## Quick start (no setup)

```bash
unzip THE-GOLDEN-AMRIT-WEBSITE.zip
cd THE-GOLDEN-AMRIT
npm install
npm run dev            # → http://localhost:3000
```

With **no database**, the whole storefront runs on the bundled **sample catalogue** (6 categories,
43 products, 7 recipes). Browsing, the cart and a clearly labelled **test order** at checkout (no payment,
nothing shipped) all work. Admin, reviews, coupons and the newsletter need the database.

Production build: `npm run build && npm start`.

---

## Full setup with database & admin

```bash
cp .env.example .env.local          # Windows: copy .env.example .env.local
# 1. Put a PostgreSQL URL in DATABASE_URL (Neon, Supabase, RDS, local Postgres…)
# 2. Generate AUTH_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

npm run db:migrate                  # creates all tables (safe to re-run)
npm run db:seed                     # loads the SAMPLE catalogue + starter recipes (only into an empty DB)
npm run admin:create -- --email you@example.com --name "Your Name" --role owner
                                    # asks for a password (min. 12 characters)
npm run dev                         # sign in at http://localhost:3000/admin/login
```

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop / production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Unit tests (pricing, coupons, signatures, auth, cart, catalogue integrity) |
| `npm run db:migrate` | Apply pending SQL migrations from `db/migrations` |
| `npm run db:seed` | Load sample products, categories and recipes (`-- --force` to overwrite sample rows) |
| `npm run admin:create` | Create or update an admin (`--role owner \| manager \| staff`) |

**Database tables:** `categories`, `products`, `product_variants`, `inventory_movements`, `customers`,
`orders`, `order_items`, `payments`, `coupons`, `coupon_redemptions`, `reviews`,
`newsletter_subscribers`, `site_settings`, `recipes`, `media`, `admin_users`, `schema_migrations`.

Every order stores a **snapshot** of each line: product name, SKU, variant label, unit price and
quantity. Historical orders never depend on today's catalogue.

---

## Environment variables

All variables are listed in `.env.example`. None are sent to the browser except
`NEXT_PUBLIC_SITE_URL` and, at checkout, the public Razorpay key ID.

| Variable | Needed for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical URLs, sitemap, Open Graph. Set **before** `npm run build`. |
| `DATABASE_URL` | Production | PostgreSQL. Without it, the store runs read-only on sample data. |
| `DATABASE_SSL` | Optional | `true` forces verified TLS (or use `?sslmode=require` in the URL). |
| `DATABASE_POOL_MAX` | Optional | Connections per server instance (default 5). Keep it low on serverless hosts. |
| `AUTH_SECRET` | Admin | 32+ random characters. Signs admin sessions. Changing it signs everyone out. |
| `ADMIN_PASSWORD` | Optional | Used only by `npm run admin:create`. Don't leave it set on the host. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Payments | Test or live keys. The secret stays on the server. |
| `RAZORPAY_WEBHOOK_SECRET` | Payments | Verifies `/api/payments/webhook` calls. |
| `ENABLE_COD` | Optional | `true` offers Cash on Delivery (fee and limit in `src/config/shipping.ts`). |
| `ENABLE_TEST_CHECKOUT` | Staging only | Allows the no-payment test checkout under `npm start`. Never set it in production. |
| `WHATSAPP_NUMBER` | Optional | Digits with country code. A number saved in **Admin → Content** takes priority. |
| `NEWSLETTER_WEBHOOK_URL` | Optional | Also forwards sign-ups (they are always stored in the DB). |

**What checkout offers:** Razorpay when keys and a database exist; COD when `ENABLE_COD=true`; a
*test order* only in `npm run dev` (or with `ENABLE_TEST_CHECKOUT=true`) and only when Razorpay keys
are absent. With none of these, checkout explains that payments aren't open yet.

---

## Admin dashboard

Sign in at **`/admin/login`**. All admin pages and server actions check the signed session **and**
the user's role on the server. A lightweight `src/proxy.ts` also redirects visitors without a session
cookie before anything renders. Failed logins are throttled.

| Area | Owner | Manager | Staff |
| --- | :---: | :---: | :---: |
| Dashboard (orders, revenue, pending, low stock, from real DB data only) | ✓ | ✓ | ✓ |
| Orders: view, customer details, status, payment, courier / tracking, notes | ✓ | ✓ | ✓ |
| Products: create, edit, deactivate, delete, variants, prices, stock, images, featured/new, related & frequently-bought-together | ✓ | ✓ | |
| Categories: names, descriptions, banners/images, subcategories, order | ✓ | ✓ | |
| Coupons: percent/fixed, minimum order, max discount, category/product scope, dates, usage limits | ✓ | ✓ | |
| Reviews: approve or reject (only verified buyers can submit) | ✓ | ✓ | |
| Recipes: create, edit, hide, link products | ✓ | ✓ | |
| Content: announcement bar, homepage/shop banner, contact, WhatsApp, social links, newsletter list | ✓ | ✓ | |
| Admin users | ✓ | | |

Catalogue, recipe and content edits go live on the storefront immediately; cached pages are
invalidated by tag. Cancelling a paid or COD order from the admin returns its stock.

---

## Razorpay payments

1. **Razorpay Dashboard → API Keys:** create *Test Mode* keys and set `RAZORPAY_KEY_ID` and
   `RAZORPAY_KEY_SECRET`.
2. **Dashboard → Webhooks:** add `https://<your-domain>/api/payments/webhook` with the events
   `payment.captured`, `payment.failed` and `order.paid`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Pay with Razorpay's test cards or UPI, then switch to **Live** keys when you launch.

The flow works like this:

- `POST /api/payments/create-order` re-prices the cart from the database. Browser prices and
  discounts are ignored, and coupons are re-validated.
- The order is saved as `pending_payment`, then a Razorpay order is created for that exact amount.
- `POST /api/payments/verify` checks the HMAC signature in constant time and checks that the Razorpay
  order belongs to this order. Only then is the order marked **paid**, stock deducted and the coupon
  redeemed. This happens exactly once, using a row lock.
- The webhook does the same if the customer closes the browser. It also checks that the paid amount
  matches the order total. Replays are safe.

No payment is ever reported as successful without a verified signature or webhook.

---

## Catalogue, variants & food-label data

- **Admin (recommended):** **Products** and **Categories** in `/admin`.
- **Seed files:** `src/data/products.ts`, `src/data/categories.ts` and `src/data/recipes.ts`. These
  are used without a database and by `npm run db:seed`.

Each product has a **category, subcategory and product type**, plus **variants** with their own
SKU, label, measurement value and **unit** (`g`, `kg`, `ml`, `l`, `pcs`, `pack`). Variants also
carry price, optional MRP and compare-at price, stock or untracked inventory, and an optional image.
Oils sell by volume, spices by weight, and gift boxes as packs.

**Food-label fields** live on each product. They are shown only when supplied, and are otherwise
marked "to be confirmed":

- ingredients and allergens
- net quantity note
- manufacturer and packer
- FSSAI licence and country of origin
- best before, batch and manufacturing date
- nutrition and customer care

**Specifications** such as oil type, processing method, form or packaging can be left empty. Empty
values show as "to be confirmed", so no processing method or claim is ever implied.

**Recommendations** are configured manually: *related products*, *frequently bought together* and
the contents of combos. **Best sellers** appear only when there are paid orders.

---

## Coupons, shipping & COD

- **Coupons:** create them in Admin → Coupons. They are evaluated in `src/lib/coupons.ts` and
  always re-checked on the server when an order is placed.
- **Shipping and COD rules:** `src/config/shipping.ts` sets the flat rate, free-shipping threshold
  (after discount), COD fee, COD order limit and low-stock threshold. These are **placeholders**
  until you confirm them.

---

## Images & hero video

- **Product, category, recipe and banner images:** upload them in the admin (stored in the `media`
  table and served from `/api/media/<id>`), or reference files in `public/images/...`.
- **Fallback illustrations:** until photography exists, the site draws bespoke illustrations for
  every product type (tins, jars, pouches, oil bottles, gift boxes) and every category.
- **Hero video:** the hero is an **animated illustration** of a tadka (brass spoon, hing, sizzling
  oil, steam), **not** video footage. To use licensed footage, put it in `public/videos/` and set
  `siteConfig.hero.video` in `src/config/site.ts`.

---

## Project structure

```
THE-GOLDEN-AMRIT/
├── db/migrations/              001_initial.sql, 002_recipes.sql
├── scripts/                    migrate.ts, seed.ts, create-admin.ts, password.ts
├── tests/unit.test.ts          npm test
├── public/                     fonts/ (self-hosted), images/{hero,products,categories,spices,oils,hing,recipes,lifestyle,brand}/, videos/, icons/
└── src/
    ├── proxy.ts                fast redirect for /admin without a session cookie
    ├── app/
    │   ├── (store)/            storefront: home, shop, shop/[category], product/[slug], cart,
    │   │                       checkout (+ success), about, contact, faq, recipes (+ [slug]), policies/*
    │   ├── admin/              login + (panel): dashboard, orders, products, categories, coupons,
    │   │                       reviews, recipes, content, users; actions.ts = authorised server actions
    │   ├── api/                products, categories, coupons/validate, orders, payments/{create-order,
    │   │                       verify,webhook}, reviews, newsletter, media/[id], admin/media
    │   ├── layout.tsx, globals.css, sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, not-found.tsx
    ├── components/
    │   ├── layout/             Navbar, MegaMenu, AnnouncementBar, Footer, CartDrawer, WhatsAppButton, PolicyLayout
    │   ├── home/               Hero, CookingAnimation, BrandIntro, CategoryShowcase, FeaturedProducts, HingStory,
    │   │                       OilsShowcase, SpicesShowcase, WhyGoldenAmrit, RecipeSection, CombosShowcase,
    │   │                       PromoBanner, Testimonials, Newsletter, HingEducation, CookingJourney
    │   ├── product/            ProductCard, ProductGallery, ProductDetails, VariantSelector, ProductFilters,
    │   │                       ProductBrowser, QuickView, RelatedProducts, ProductReviews, ReviewForm
    │   ├── category/           CategoryBanner, CategoryGrid
    │   ├── cart/, checkout/, recipe/, admin/, ui/, animations/, visuals/ (generated art)
    ├── config/                 site.ts (brand + defaults), navigation.ts, shipping.ts
    ├── context/                CartContext (persistent, variant-preserving), CatalogContext
    ├── data/                   seed catalogue, categories, recipes, FAQs, testimonials, hing guide
    ├── hooks/                  useCart, useRecentlyViewed, useScrollAnimation
    ├── lib/                    db, catalog (cached), recipes (cached), storefront (cached settings/reviews),
    │                           pricing, coupons, shipping, inventory, orders, payments, auth, validations,
    │                           utils, product-fields, catalog-utils, repos/ (SQL per table group)
    └── types/                  product, category, order, payment
```

**Rendering model:** pages are prerendered static shells. Catalogue, settings, recipes and reviews
are read through `"use cache"` functions tagged `catalog`, `settings`, `recipes` and `reviews`, and
admin edits invalidate those tags. Checkout and admin render at request time.

---

## Deployment (Vercel)

1. Create a hosted PostgreSQL database (Neon or Supabase work well with Vercel).
2. From your machine, with `DATABASE_URL` pointing at it, run `npm run db:migrate`, then
   `npm run db:seed` (optional) and `npm run admin:create -- …`.
3. Import the project into Vercel and set the [environment variables](#environment-variables) for
   *Production*. Set `NEXT_PUBLIC_SITE_URL` to `https://your-domain`, and keep `DATABASE_POOL_MAX`
   at 3–5.
4. Deploy. The build reads the catalogue from the database, so it must be reachable from Vercel.
5. **Domain:** Vercel → Project → Domains, then add your domain and the DNS records it shows. Update
   `NEXT_PUBLIC_SITE_URL` and redeploy.
6. Add the Razorpay webhook with your live domain, and switch to live keys.
7. **Check after deploying:** `/`, `/shop`, a product page, `/sitemap.xml` and `/admin/login`. Then
   place one real low-value order and refund it from the Razorpay dashboard.

**Security notes:**
- Secrets live only in environment variables, and all prices and discounts are computed on the server.
- Admin access is role-checked on every request.
- Uploads are restricted to images under the size limit.
- Security headers are set in `next.config.ts`.
- For heavy traffic, move media to object storage (S3, R2, Cloudinary) and add rate limiting at the
  edge.

---

## Testing

| Check | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint` | Clean |
| `npm run build` with database / without database | Pass (102 routes) |
| `npm test` | 6 groups pass: pricing, coupons, signatures, auth, cart, catalogue integrity |
| API + PostgreSQL integration (39 checks) | Pass, including tampered prices ignored, stock deduction, payment and webhook signatures |
| Browser end-to-end (34 checks: storefront, cart, coupon, COD checkout, admin flows) | Pass |
| Layout at 375 / 834 / 1280 / 1920 px across 14 pages | No horizontal overflow |

The integration and browser test scripts used during development (Puppeteer and an embedded
PostgreSQL) are not part of this repository. A **real Razorpay payment** could not be run in the build
environment because Razorpay's API was unreachable from it, so the payment path was tested with
simulated signatures and webhooks. Run one test-mode payment with your own keys before launch.

---

## Launch checklist

- [ ] **Products:** real names, variants, prices, MRP, stock, photos and ingredients. Set `isSample`
      off for each, then set `catalogueIsSample: false` in `src/config/site.ts`.
- [ ] **Food-label data** per product: FSSAI, allergens, manufacturer/packer, best before and the rest.
- [ ] **Specifications:** fill or delete each "to be confirmed" value (for example oil processing methods).
- [ ] **Shipping, COD fee and limits** in `src/config/shipping.ts`; set `isSample: false`.
- [ ] **Admin → Content:** contact email, phone, address, hours, WhatsApp, social links, legal name.
- [ ] **Testimonials** (`src/data/testimonials.ts`): use genuine reviews or remove them, then set
      `testimonialsAreSample: false`.
- [ ] **Policies** in `src/app/(store)/policies/*`: complete every `[bracketed]` item and get a legal review.
- [ ] **About page:** the founder story.
- [ ] **FAQs** marked as needing business input (`src/data/faqs.ts`).
- [ ] **Brand claims:** add purity, organic, origin or certification claims only if verified.
- [ ] **Environment:** production `DATABASE_URL`, `AUTH_SECRET`, live Razorpay keys and webhook
      secret, `NEXT_PUBLIC_SITE_URL`.
- [ ] **Remove** `ENABLE_TEST_CHECKOUT` from production.

---

## Known limitations

- **No customer accounts:** checkout is guest-only. The Account link is intentionally absent.
- **No order emails or SMS yet:** connect a provider such as Resend, SES or MSG91 to send confirmations.
- **Images in Postgres:** fine for a catalogue of this size; move to object storage at scale.
- **Login throttling is per server instance:** use edge rate limiting for stronger protection on
  serverless hosts.
- **Policies, testimonials and the About story** are templates or placeholders.
=======
# thegoldenamrit
Premium Indian kitchen-essentials store: hing, spices, oils &amp; gift combos. Built with Next.js 16, TypeScript, Tailwind &amp; PostgreSQL. Features a GSAP-animated hero, mega menu, variant-aware cart, coupons, Razorpay with server-verified payments, COD, and a role-based admin dashboard for products, orders, inventory &amp; content.
>>>>>>> 44838ef2f6065a90b679d03b3ec0170f2bb3e24c
