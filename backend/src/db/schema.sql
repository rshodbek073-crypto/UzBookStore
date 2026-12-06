CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  is_main     BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order  INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS books (
  id               SERIAL PRIMARY KEY,
  title            TEXT NOT NULL,
  author           TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  price            INT NOT NULL CHECK (price >= 0),
  discount_percent INT NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 90),
  stock            INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category_id      INT REFERENCES categories(id) ON DELETE SET NULL,
  rating           NUMERIC(2,1) NOT NULL DEFAULT 4.5,
  sold             INT NOT NULL DEFAULT 0,
  cover_url        TEXT,
  cover_color      TEXT NOT NULL DEFAULT '#B66B45',
  is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category_id);

CREATE TABLE IF NOT EXISTS customers (
  id          SERIAL PRIMARY KEY,
  full_name   TEXT NOT NULL,
  phone       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE SEQUENCE IF NOT EXISTS order_no_seq START 10001;

CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  order_no         BIGINT NOT NULL UNIQUE DEFAULT nextval('order_no_seq'),
  idempotency_key  TEXT NOT NULL UNIQUE,
  customer_id      INT REFERENCES customers(id) ON DELETE SET NULL,
  full_name        TEXT NOT NULL,
  phone            TEXT NOT NULL,
  region           TEXT NOT NULL,
  district         TEXT NOT NULL,
  address          TEXT NOT NULL,
  notes            TEXT NOT NULL DEFAULT '',
  total            INT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'Yangi'
                   CHECK (status IN ('Yangi','Tasdiqlandi','Yetkazilmoqda','Yetkazib berildi','Bekor qilindi')),
  telegram_sent    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id          SERIAL PRIMARY KEY,
  order_id    INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  book_id     INT REFERENCES books(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  author      TEXT NOT NULL,
  quantity    INT NOT NULL CHECK (quantity > 0),
  unit_price  INT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id             SERIAL PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
