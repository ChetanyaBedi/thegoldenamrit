-- The Golden Amrit — initial schema (PostgreSQL 13+)
-- Applied by `npm run db:migrate`. Money is stored as integer paise.

-- ── Catalogue ────────────────────────────────────────────────────────────
CREATE TABLE categories (
  id             TEXT PRIMARY KEY,                -- URL slug, e.g. 'spices'
  name           TEXT NOT NULL,
  short_name     TEXT NOT NULL,
  tagline        TEXT NOT NULL DEFAULT '',
  description    TEXT NOT NULL DEFAULT '',
  story          JSONB NOT NULL DEFAULT '[]',
  accent         TEXT NOT NULL DEFAULT 'gold',
  art            TEXT NOT NULL DEFAULT 'hing',
  image          JSONB,
  subcategories  JSONB NOT NULL DEFAULT '[]',
  sort_order     INTEGER NOT NULL DEFAULT 0,
  active         BOOLEAN NOT NULL DEFAULT TRUE,
  seo            JSONB NOT NULL DEFAULT '{}',
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id                      TEXT PRIMARY KEY,
  slug                    TEXT NOT NULL UNIQUE,
  name                    TEXT NOT NULL,
  category_id             TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE,
  subcategory_id          TEXT,
  product_type            TEXT NOT NULL,
  tagline                 TEXT NOT NULL DEFAULT '',
  short_description       TEXT NOT NULL DEFAULT '',
  description             JSONB NOT NULL DEFAULT '[]',
  images                  JSONB NOT NULL DEFAULT '[]',
  pack                    JSONB NOT NULL,
  specifications          JSONB NOT NULL DEFAULT '[]',
  food_label              JSONB NOT NULL DEFAULT '{}',
  usage                   JSONB NOT NULL DEFAULT '[]',
  storage                 JSONB NOT NULL DEFAULT '[]',
  highlights              JSONB NOT NULL DEFAULT '[]',
  featured                BOOLEAN NOT NULL DEFAULT FALSE,
  is_new                  BOOLEAN NOT NULL DEFAULT FALSE,
  active                  BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample               BOOLEAN NOT NULL DEFAULT FALSE,
  related_slugs           JSONB NOT NULL DEFAULT '[]',
  frequently_bought_with  JSONB NOT NULL DEFAULT '[]',
  bundle_items            JSONB NOT NULL DEFAULT '[]',
  seo                     JSONB NOT NULL DEFAULT '{}',
  sort_order              INTEGER NOT NULL DEFAULT 0,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX products_category_idx ON products (category_id, sort_order);

CREATE TABLE product_variants (
  id                  TEXT PRIMARY KEY,
  product_id          TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku                 TEXT NOT NULL UNIQUE,
  label               TEXT NOT NULL,
  measurement_value   NUMERIC(12,3) NOT NULL,
  unit                TEXT NOT NULL CHECK (unit IN ('g','kg','ml','l','pcs','pack')),
  price_paise         INTEGER NOT NULL CHECK (price_paise >= 0),
  compare_at_paise    INTEGER CHECK (compare_at_paise >= 0),
  mrp_paise           INTEGER CHECK (mrp_paise >= 0),
  stock_quantity      INTEGER NOT NULL DEFAULT 0,
  track_inventory     BOOLEAN NOT NULL DEFAULT TRUE,
  image               JSONB,
  active              BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order          INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX product_variants_product_idx ON product_variants (product_id, sort_order);

CREATE TABLE inventory_movements (
  id           BIGSERIAL PRIMARY KEY,
  variant_id   TEXT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  change       INTEGER NOT NULL,
  reason       TEXT NOT NULL,          -- 'order', 'admin_adjustment', 'cancellation'
  order_id     UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE media (
  id          UUID PRIMARY KEY,
  filename    TEXT NOT NULL,
  mime_type   TEXT NOT NULL,
  size_bytes  INTEGER NOT NULL,
  data        BYTEA NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Customers & orders ───────────────────────────────────────────────────
CREATE TABLE customers (
  id          UUID PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE coupons (
  code                 TEXT PRIMARY KEY,           -- stored upper-case
  description          TEXT,
  type                 TEXT NOT NULL CHECK (type IN ('percent','fixed')),
  value                NUMERIC(10,2) NOT NULL CHECK (value > 0),
  max_discount_paise   INTEGER,
  min_order_paise      INTEGER,
  category_ids         JSONB NOT NULL DEFAULT '[]',
  product_slugs        JSONB NOT NULL DEFAULT '[]',
  starts_at            TIMESTAMPTZ,
  expires_at           TIMESTAMPTZ,
  usage_limit          INTEGER,
  per_customer_limit   INTEGER,
  used_count           INTEGER NOT NULL DEFAULT 0,
  active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id                   UUID PRIMARY KEY,
  order_number         TEXT NOT NULL UNIQUE,
  customer_id          UUID REFERENCES customers(id),
  customer_name        TEXT NOT NULL,
  customer_email       TEXT NOT NULL,
  customer_phone       TEXT NOT NULL,
  shipping_address     JSONB NOT NULL,
  notes                TEXT,
  subtotal_paise       INTEGER NOT NULL CHECK (subtotal_paise >= 0),
  discount_paise       INTEGER NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  shipping_paise       INTEGER NOT NULL CHECK (shipping_paise >= 0),
  cod_fee_paise        INTEGER NOT NULL DEFAULT 0 CHECK (cod_fee_paise >= 0),
  total_paise          INTEGER NOT NULL CHECK (total_paise >= 0),
  coupon_code          TEXT REFERENCES coupons(code) ON UPDATE CASCADE,
  currency             TEXT NOT NULL DEFAULT 'INR',
  payment_method       TEXT NOT NULL CHECK (payment_method IN ('razorpay','cod','test')),
  payment_status       TEXT NOT NULL CHECK (payment_status IN ('created','paid','failed','cod_pending','cod_collected','refunded','test_no_payment')),
  order_status         TEXT NOT NULL CHECK (order_status IN ('pending_payment','confirmed','processing','shipped','delivered','cancelled','test')),
  razorpay_order_id    TEXT UNIQUE,
  razorpay_payment_id  TEXT,
  committed            BOOLEAN NOT NULL DEFAULT FALSE,
  fulfilment           JSONB NOT NULL DEFAULT '{}',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX orders_created_at_idx ON orders (created_at DESC);
CREATE INDEX orders_status_idx ON orders (order_status);
CREATE INDEX orders_email_idx ON orders (customer_email);

-- Snapshot of each purchased line, independent of later catalogue edits.
CREATE TABLE order_items (
  id                 BIGSERIAL PRIMARY KEY,
  order_id           UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id         TEXT,
  product_slug       TEXT NOT NULL,
  product_name       TEXT NOT NULL,
  sku                TEXT NOT NULL,
  variant_id         TEXT NOT NULL,
  variant_label      TEXT NOT NULL,
  unit_price_paise   INTEGER NOT NULL,
  quantity           INTEGER NOT NULL CHECK (quantity > 0),
  line_total_paise   INTEGER NOT NULL
);
CREATE INDEX order_items_order_idx ON order_items (order_id);
CREATE INDEX order_items_slug_idx ON order_items (product_slug);

CREATE TABLE payments (
  id                   UUID PRIMARY KEY,
  order_id             UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider             TEXT NOT NULL CHECK (provider IN ('razorpay','cod')),
  provider_order_id    TEXT,
  provider_payment_id  TEXT,
  amount_paise         INTEGER NOT NULL,
  status               TEXT NOT NULL CHECK (status IN ('created','authorized','captured','failed','refunded')),
  source               TEXT NOT NULL CHECK (source IN ('checkout','webhook','admin')),
  raw                  JSONB,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX payments_order_idx ON payments (order_id);
CREATE UNIQUE INDEX payments_provider_payment_uidx ON payments (provider_payment_id, status) WHERE provider_payment_id IS NOT NULL;

CREATE TABLE coupon_redemptions (
  id              BIGSERIAL PRIMARY KEY,
  coupon_code     TEXT NOT NULL REFERENCES coupons(code) ON UPDATE CASCADE,
  order_id        UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  customer_email  TEXT NOT NULL,
  discount_paise  INTEGER NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX coupon_redemptions_email_idx ON coupon_redemptions (coupon_code, customer_email);

-- ── Reviews, newsletter, content, admin ─────────────────────────────────
CREATE TABLE reviews (
  id                 UUID PRIMARY KEY,
  product_slug       TEXT NOT NULL,
  order_id           UUID REFERENCES orders(id) ON DELETE SET NULL,
  customer_name      TEXT NOT NULL,
  rating             INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title              TEXT,
  body               TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  verified_purchase  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_slug, order_id)
);
CREATE INDEX reviews_product_idx ON reviews (product_slug, status);

CREATE TABLE newsletter_subscribers (
  email       TEXT PRIMARY KEY,
  source      TEXT NOT NULL DEFAULT 'website',
  status      TEXT NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed','unsubscribed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE site_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE admin_users (
  id              UUID PRIMARY KEY,
  email           TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  password_hash   TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('owner','manager','staff')),
  active          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at   TIMESTAMPTZ
);
