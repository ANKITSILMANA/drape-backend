-- ============================================================
--  DRAPE E-COMMERCE — SUPABASE DATABASE SETUP
--  Run this entire file in: Supabase > SQL Editor > New Query
-- ============================================================

-- ─── USERS TABLE ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PRODUCTS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  price       NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  description TEXT DEFAULT '',
  category    TEXT NOT NULL,
  image_url   TEXT DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDERS TABLE ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_price      NUMERIC(10, 2) NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'processing', 'shipped', 'completed', 'cancelled')),
  shipping_address TEXT DEFAULT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDER ITEMS TABLE ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity   INT NOT NULL CHECK (quantity > 0),
  price      NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_users_email        ON users(email);
CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_user_id     ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order  ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_prod   ON order_items(product_id);

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────
-- We're using the service role key on the backend, so RLS
-- won't block our server. But let's enable it for safety.

ALTER TABLE users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE products    ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Allow service role to bypass all RLS (default Supabase behavior)
-- The backend uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.

-- ─── SAMPLE DATA ────────────────────────────────────────────
-- Sample Products
INSERT INTO products (name, price, description, category, image_url) VALUES
  ('Classic White Tee',        799,  'A timeless essential. 100% organic cotton, relaxed fit.',       'tops',        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'),
  ('Linen Overshirt',         1899,  'Lightweight linen blend. Perfect for layering year-round.',     'tops',        'https://images.unsplash.com/photo-1594938298603-c8148c4b4b10?w=600&q=80'),
  ('Slim Chino Trousers',     2199,  'Tailored chinos in stretch cotton. Versatile and comfortable.', 'bottoms',     'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80'),
  ('Wide-Leg Trousers',       2499,  'Relaxed wide-leg silhouette. High-waisted with front pleats.',  'bottoms',     'https://images.unsplash.com/photo-1594938298603-c8148c4b4b10?w=600&q=80'),
  ('Minimal Wool Coat',       8999,  'Structured wool blend coat. Single-breasted, knee length.',     'outerwear',   'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80'),
  ('Puffer Jacket',           5499,  'Lightweight and warm. Packable design for travel.',             'outerwear',   'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80'),
  ('Slip Midi Dress',         2999,  'Silky satin-feel slip dress. Adjustable straps.',               'dresses',     'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80'),
  ('Cotton Shirt Dress',      2499,  'Relaxed shirt dress in breathable cotton poplin.',               'dresses',     'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=600&q=80'),
  ('Canvas Tote Bag',          899,  'Large canvas tote. Internal zip pocket, reinforced handles.',   'accessories', 'https://images.unsplash.com/photo-1523380677598-64d85d1a2253?w=600&q=80'),
  ('Leather Belt',             999,  'Full-grain leather belt. Brushed silver buckle.',               'accessories', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'),
  ('Striped Breton Top',      1299,  'Classic French-inspired breton stripe. 100% cotton.',           'new',         'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=600&q=80'),
  ('Relaxed Blazer',          4999,  'Unstructured single-breasted blazer. Work-to-weekend versatility.','new',      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80')
ON CONFLICT DO NOTHING;

-- ─── CREATE ADMIN USER ──────────────────────────────────────
-- IMPORTANT: Replace the password hash below.
-- To generate a bcrypt hash for "admin123":
--   node -e "const b=require('bcryptjs'); b.hash('admin123',12).then(console.log)"
-- Then replace the hash below.

-- Default admin credentials: admin@drape.com / admin123
INSERT INTO users (name, email, password, role) VALUES
  ('Admin User', 'admin@drape.com',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCAgMmRmQ5JbJFfQvnJlGBO',
   'admin')
ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- After running this script:
-- 1. Admin login: admin@drape.com / admin123
-- 2. Users register via /register with role = 'user'
-- 3. Check your Supabase Table Editor to verify the tables
-- ============================================================
