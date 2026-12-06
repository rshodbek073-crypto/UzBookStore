import { Router } from 'express';
import { query } from '../db/pool.js';
import { asyncHandler } from '../middleware/validate.js';
import { generateCoverPng } from '../services/cover.js';

export const BOOK_SELECT = `
  SELECT b.id, b.title, b.author, b.description, b.price, b.discount_percent, b.stock, b.rating, b.sold,
         b.is_featured, b.created_at, b.category_id, c.name AS category, c.slug AS category_slug,
         ROUND(b.price * (100 - b.discount_percent) / 100.0)::int AS final_price,
         COALESCE(b.cover_url, '/api/books/' || b.id || '/cover.png?v=' || EXTRACT(EPOCH FROM b.created_at)::bigint) AS cover_url
  FROM books b LEFT JOIN categories c ON c.id = b.category_id`;

export const catalog = Router();

catalog.get('/categories', asyncHandler(async (_req, res) => {
  const { rows } = await query('SELECT id, name, slug, is_main, sort_order FROM categories ORDER BY is_main DESC, sort_order, id');
  res.json(rows);
}));

catalog.get('/books', asyncHandler(async (_req, res) => {
  const { rows } = await query(`${BOOK_SELECT} ORDER BY b.created_at DESC, b.id DESC`);
  res.json(rows);
}));

catalog.get('/books/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Noto'g'ri ID" });
  const { rows } = await query(`${BOOK_SELECT} WHERE b.id = $1`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'Kitob topilmadi' });
  res.json(rows[0]);
}));

const coverCache = new Map();
catalog.get('/books/:id/cover.png', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).end();
  const { rows } = await query('SELECT id, title, author, cover_color FROM books WHERE id = $1', [id]);
  const b = rows[0];
  if (!b) return res.status(404).end();
  const key = `${b.id}|${b.title}|${b.author}|${b.cover_color}`;
  let buf = coverCache.get(key);
  if (!buf) {
    buf = await generateCoverPng({ title: b.title, author: b.author, color: b.cover_color });
    if (coverCache.size > 500) coverCache.clear();
    coverCache.set(key, buf);
  }
  res.set({ 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' }).send(buf);
}));
