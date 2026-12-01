-- Recipes become editable in /admin/recipes.
-- The recipe body (ingredients, steps, linked products, art) is stored as JSONB.
CREATE TABLE IF NOT EXISTS recipes (
  slug        TEXT PRIMARY KEY,
  data        JSONB       NOT NULL,
  sort_order  INTEGER     NOT NULL DEFAULT 100,
  active      BOOLEAN     NOT NULL DEFAULT TRUE,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS recipes_sort_idx ON recipes (sort_order, slug);
