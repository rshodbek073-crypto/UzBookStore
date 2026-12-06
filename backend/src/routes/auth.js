import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { query } from '../db/pool.js';
import { asyncHandler, validate } from '../middleware/validate.js';
import { signToken } from '../middleware/auth.js';

export const auth = Router();

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: "Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring." } });
const schema = z.object({ email: z.string().trim().toLowerCase().email('Email noto\'g\'ri'), password: z.string().min(1, 'Parolni kiriting').max(200) });
const DUMMY = bcrypt.hashSync('dummy-password', 12);

auth.post('/login', limiter, validate(schema), asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await query('SELECT id, email, password_hash FROM admin_users WHERE email = $1', [email]);
  const ok = await bcrypt.compare(password, rows[0]?.password_hash || DUMMY);
  if (!rows[0] || !ok) return res.status(401).json({ error: "Email yoki parol noto'g'ri" });
  res.json({ token: signToken(rows[0]), email: rows[0].email });
}));
