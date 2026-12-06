import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { pool, query } from '../db/pool.js';
import { asyncHandler, validate } from '../middleware/validate.js';
import { notifyNewOrder } from '../services/telegram.js';

export const REGIONS = [
  "Toshkent shahri", 'Toshkent viloyati', 'Andijon viloyati', 'Buxoro viloyati', "Farg'ona viloyati",
  'Jizzax viloyati', 'Xorazm viloyati', 'Namangan viloyati', 'Navoiy viloyati', 'Qashqadaryo viloyati',
  "Qoraqalpog'iston Respublikasi", 'Samarqand viloyati', 'Sirdaryo viloyati', 'Surxondaryo viloyati',
];

/** Accepts "90 123 45 67", "+998 90 123-45-67", "998901234567" and returns "+998901234567". */
export function normalizePhone(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  return null;
}

const orderSchema = z.object({
  idempotency_key: z.string().min(8).max(100),
  full_name: z.string().trim().min(3, "Ism-familiyani to'liq kiriting").max(120),
  phone: z.string().refine((v) => normalizePhone(v) !== null, "Telefon raqami noto'g'ri (masalan: +998 90 123 45 67)"),
  region: z.enum(REGIONS, { errorMap: () => ({ message: 'Viloyatni tanlang' }) }),
  district: z.string().trim().min(2, 'Tumanni kiriting').max(100),
  address: z.string().trim().min(5, "To'liq manzilni kiriting").max(300),
  notes: z.string().trim().max(500).optional().default(''),
  items: z.array(z.object({ book_id: z.number().int().positive(), quantity: z.number().int().min(1).max(50) })).min(1, "Savat bo'sh").max(50),
});

export const orders = Router();

const limiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring." } });

orders.post('/', limiter, validate(orderSchema), asyncHandler(async (req, res) => {
  const d = req.body;
  const phone = normalizePhone(d.phone);

  // Duplicate submission (double click / retry): return the order that already exists.
  const dup = await query('SELECT id, order_no, total, created_at FROM orders WHERE idempotency_key = $1', [d.idempotency_key]);
  if (dup.rows[0]) return res.status(200).json({ ...dup.rows[0], duplicate: true });

  // Merge duplicate book lines.
  const merged = new Map();
  for (const it of d.items) merged.set(it.book_id, (merged.get(it.book_id) || 0) + it.quantity);

  const client = await pool.connect();
  let order, items, books;
  try {
    await client.query('BEGIN');
    const ids = [...merged.keys()];
    const found = await client.query(
      `SELECT id, title, author, stock, cover_url, cover_color,
              ROUND(price * (100 - discount_percent) / 100.0)::int AS final_price
       FROM books WHERE id = ANY($1) ORDER BY id FOR UPDATE`, [ids]);
    books = found.rows;
    if (books.length !== ids.length) throw Object.assign(new Error("Ba'zi kitoblar topilmadi"), { status: 400 });

    let total = 0;
    items = [];
    for (const b of books) {
      const qty = merged.get(b.id);
      if (b.stock < qty) throw Object.assign(new Error(`"${b.title}" kitobidan omborda faqat ${b.stock} dona qoldi`), { status: 409 });
      total += b.final_price * qty;   // price always comes from the database
      items.push({ book_id: b.id, title: b.title, author: b.author, quantity: qty, unit_price: b.final_price });
    }

    const cust = await client.query(
      `INSERT INTO customers (full_name, phone) VALUES ($1,$2)
       ON CONFLICT (phone) DO UPDATE SET full_name = EXCLUDED.full_name RETURNING id`, [d.full_name, phone]);

    const ins = await client.query(
      `INSERT INTO orders (idempotency_key, customer_id, full_name, phone, region, district, address, notes, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [d.idempotency_key, cust.rows[0].id, d.full_name, phone, d.region, d.district, d.address, d.notes, total]);
    order = ins.rows[0];

    for (const it of items) {
      await client.query(
        'INSERT INTO order_items (order_id, book_id, title, author, quantity, unit_price) VALUES ($1,$2,$3,$4,$5,$6)',
        [order.id, it.book_id, it.title, it.author, it.quantity, it.unit_price]);
      await client.query('UPDATE books SET stock = stock - $1, sold = sold + $1 WHERE id = $2', [it.quantity, it.book_id]);
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    if (e.code === '23505') {   // racing duplicate with the same idempotency key
      const again = await query('SELECT id, order_no, total, created_at FROM orders WHERE idempotency_key = $1', [d.idempotency_key]);
      if (again.rows[0]) return res.json({ ...again.rows[0], duplicate: true });
    }
    throw e;
  } finally {
    client.release();
  }

  // Respond first; Telegram is sent right away in the background and never blocks or fails checkout.
  res.status(201).json({ id: order.id, order_no: order.order_no, total: order.total, created_at: order.created_at });
  notifyNewOrder(order, items, books).catch((e) => console.error('[telegram] unexpected:', e));
}));
