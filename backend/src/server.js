import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import fs from 'node:fs';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { uploadsDir } from './services/cover.js';
import { telegramConfigured } from './services/telegram.js';
import { catalog } from './routes/catalog.js';
import { orders, REGIONS } from './routes/orders.js';
import { auth } from './routes/auth.js';
import { admin } from './routes/admin.js';

fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', index: false }));
app.get('/api/health', (_req, res) => res.json({ ok: true, telegram: telegramConfigured() }));
app.get('/api/regions', (_req, res) => res.json(REGIONS));
app.use('/api', catalog);
app.use('/api/orders', orders);
app.use('/api/auth', auth);
app.use('/api/admin', admin);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Topilmadi' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: "JSON noto'g'ri" });
  const status = err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: status >= 500 ? 'Serverda xatolik yuz berdi' : err.message });
});

const server = app.listen(config.port, () => {
  console.log(`[server] http://localhost:${config.port}  (telegram: ${telegramConfigured() ? 'configured' : 'NOT configured'})`);
});
const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
