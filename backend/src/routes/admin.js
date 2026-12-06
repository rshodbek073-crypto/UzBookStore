import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pool, query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import { asyncHandler, validate } from '../middleware/validate.js';
import { uploadsDir } from '../services/cover.js';
import { BOOK_SELECT } from './catalog.js';

export const admin = Router();
admin.use(requireAdmin);

export const STATUSES = ['Yangi', 'Tasdiqlandi', 'Yetkazilmoqda', 'Yetkazib berildi', 'Bekor qilindi'];
const idParam = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) { res.status(400).json({ error: "Noto'g'ri ID" }); return null; }
  return id;
};

/* ---------- Stats ---------- */
admin.get('/stats', asyncHandler(async (_req, res) => {
  const [o, b, byStatus] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total_orders,
                  COALESCE(SUM(total) FILTER (WHERE status <> 'Bekor qilindi'), 0)::bigint AS revenue,
                  COUNT(*) FILTER (WHERE status = 'Yangi')::int AS new_orders FROM orders`),
    query(`SELECT COUNT(*)::int AS books, COALESCE(SUM(stock),0)::int AS units, COUNT(*) FILTER (WHERE stock <= 5)::int AS low_stock FROM books`),
    query('SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status'),
  ]);
  res.json({ ...o.rows[0], revenue: Number(o.rows[0].revenue), ...b.rows[0], by_status: byStatus.rows });
}));

/* ---------- Orders ---------- */
admin.get('/orders', asyncHandler(async (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : null;
  const { rows } = await query(
    `SELECT o.*, (SELECT COALESCE(SUM(quantity),0)::int FROM order_items WHERE order_id = o.id) AS items_count
     FROM orders o WHERE ($1::text IS NULL OR o.status = $1) ORDER BY o.created_at DESC LIMIT 500`, [status]);
  res.json(rows);
}));

admin.get('/orders/:id', asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const o = await query('SELECT * FROM orders WHERE id = $1', [id]);
  if (!o.rows[0]) return res.status(404).json({ error: 'Buyurtma topilmadi' });
  const items = await query(
    `SELECT oi.*, COALESCE(b.cover_url, '/api/books/' || oi.book_id || '/cover.png') AS cover_url
     FROM order_items oi LEFT JOIN books b ON b.id = oi.book_id WHERE oi.order_id = $1 ORDER BY oi.id`, [id]);
  res.json({ ...o.rows[0], items: items.rows });
}));

admin.patch('/orders/:id/status', validate(z.object({ status: z.enum(STATUSES) })), asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cur = await client.query('SELECT id, status FROM orders WHERE id = $1 FOR UPDATE', [id]);
    if (!cur.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Buyurtma topilmadi' }); }
    const prev = cur.rows[0].status, next = req.body.status;
    if (prev === 'Bekor qilindi' && next !== prev) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: "Bekor qilingan buyurtma holatini o'zgartirib bo'lmaydi" });
    }
    if (next === 'Bekor qilindi' && prev !== next) {   // put the books back on the shelf
      await client.query(
        `UPDATE books b SET stock = b.stock + oi.quantity, sold = GREATEST(b.sold - oi.quantity, 0)
         FROM order_items oi WHERE oi.order_id = $1 AND oi.book_id = b.id`, [id]);
    }
    const upd = await client.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [next, id]);
    await client.query('COMMIT');
    res.json(upd.rows[0]);
  } catch (e) { await client.query('ROLLBACK').catch(() => {}); throw e; }
  finally { client.release(); }
}));

/* ---------- Categories ---------- */
const catSchema = z.object({ name: z.string().trim().min(2, 'Nomi juda qisqa').max(60), is_main: z.boolean().default(false), sort_order: z.number().int().min(0).max(999).default(50) });
const slugify = (s) => s.toLowerCase().replace(/['`’‘ʻʼ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;

admin.post('/categories', validate(catSchema), asyncHandler(async (req, res) => {
  const { name, is_main, sort_order } = req.body;
  try {
    const { rows } = await query('INSERT INTO categories (name, slug, is_main, sort_order) VALUES ($1,$2,$3,$4) RETURNING *', [name, slugify(name), is_main, sort_order]);
    res.status(201).json(rows[0]);
  } catch (e) { if (e.code === '23505') return res.status(409).json({ error: 'Bunday kategoriya mavjud' }); throw e; }
}));
admin.put('/categories/:id', validate(catSchema), asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const { name, is_main, sort_order } = req.body;
  try {
    const { rows } = await query('UPDATE categories SET name=$1, slug=$2, is_main=$3, sort_order=$4 WHERE id=$5 RETURNING *', [name, slugify(name), is_main, sort_order, id]);
    if (!rows[0]) return res.status(404).json({ error: 'Topilmadi' });
    res.json(rows[0]);
  } catch (e) { if (e.code === '23505') return res.status(409).json({ error: 'Bunday kategoriya mavjud' }); throw e; }
}));
admin.delete('/categories/:id', asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const used = await query('SELECT COUNT(*)::int AS n FROM books WHERE category_id = $1', [id]);
  if (used.rows[0].n > 0) return res.status(409).json({ error: `Bu kategoriyada ${used.rows[0].n} ta kitob bor. Avval ularni boshqa kategoriyaga o'tkazing.` });
  await query('DELETE FROM categories WHERE id = $1', [id]);
  res.json({ ok: true });
}));

/* ---------- Books ---------- */
const bookSchema = z.object({
  title: z.string().trim().min(1, 'Nomini kiriting').max(200),
  author: z.string().trim().min(1, 'Muallifni kiriting').max(150),
  description: z.string().trim().max(5000).default(''),
  price: z.number().int().min(0, "Narx manfiy bo'lishi mumkin emas").max(100000000),
  discount_percent: z.number().int().min(0).max(90).default(0),
  stock: z.number().int().min(0).max(100000).default(0),
  category_id: z.number().int().positive().nullable(),
  rating: z.number().min(0).max(5).default(4.5),
  is_featured: z.boolean().default(false),
  cover_url: z.string().max(300).nullable().optional(),
  cover_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#B66B45'),
});
const coverOk = (u) => !u || /^\/uploads\/[\w.-]+$/.test(u);

admin.get('/books', asyncHandler(async (_req, res) => {
  const { rows } = await query(`${BOOK_SELECT} ORDER BY b.id DESC`);
  res.json(rows);
}));
admin.post('/books', validate(bookSchema), asyncHandler(async (req, res) => {
  const b = req.body;
  if (!coverOk(b.cover_url)) return res.status(400).json({ error: "Muqova manzili noto'g'ri" });
  const { rows } = await query(
    `INSERT INTO books (title, author, description, price, discount_percent, stock, category_id, rating, is_featured, cover_url, cover_color)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [b.title, b.author, b.description, b.price, b.discount_percent, b.stock, b.category_id, b.rating, b.is_featured, b.cover_url || null, b.cover_color]);
  const full = await query(`${BOOK_SELECT} WHERE b.id = $1`, [rows[0].id]);
  res.status(201).json(full.rows[0]);
}));
admin.put('/books/:id', validate(bookSchema), asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const b = req.body;
  if (!coverOk(b.cover_url)) return res.status(400).json({ error: "Muqova manzili noto'g'ri" });
  const { rowCount } = await query(
    `UPDATE books SET title=$1, author=$2, description=$3, price=$4, discount_percent=$5, stock=$6, category_id=$7, rating=$8, is_featured=$9, cover_url=$10, cover_color=$11 WHERE id=$12`,
    [b.title, b.author, b.description, b.price, b.discount_percent, b.stock, b.category_id, b.rating, b.is_featured, b.cover_url || null, b.cover_color, id]);
  if (!rowCount) return res.status(404).json({ error: 'Kitob topilmadi' });
  const full = await query(`${BOOK_SELECT} WHERE b.id = $1`, [id]);
  res.json(full.rows[0]);
}));
admin.patch('/books/:id/stock', validate(z.object({ stock: z.number().int().min(0).max(100000) })), asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const { rowCount } = await query('UPDATE books SET stock = $1 WHERE id = $2', [req.body.stock, id]);
  if (!rowCount) return res.status(404).json({ error: 'Kitob topilmadi' });
  res.json({ ok: true });
}));
admin.delete('/books/:id', asyncHandler(async (req, res) => {
  const id = idParam(req, res); if (!id) return;
  const { rows } = await query('DELETE FROM books WHERE id = $1 RETURNING cover_url', [id]);   // order_items keep a snapshot (book_id -> NULL)
  if (!rows[0]) return res.status(404).json({ error: 'Kitob topilmadi' });
  if (rows[0].cover_url?.startsWith('/uploads/')) fs.unlink(path.join(uploadsDir, path.basename(rows[0].cover_url))).catch(() => {});
  res.json({ ok: true });
}));

/* ---------- Cover upload ---------- */
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (_req, file, cb) => cb(null, `${crypto.randomBytes(12).toString('hex')}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => (EXT[file.mimetype] ? cb(null, true) : cb(new Error('Faqat JPG, PNG yoki WEBP rasm yuklash mumkin'))),
});
admin.post('/upload', (req, res, next) => upload.single('cover')(req, res, (err) => {
  if (err) return res.status(400).json({ error: err.message });
  if (!req.file) return res.status(400).json({ error: 'Fayl tanlanmadi' });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
}));
