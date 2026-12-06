import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  env: process.env.NODE_ENV || 'development',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  publicApiUrl: (process.env.PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, ''),
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/uzbookstore',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  jwtSecret: process.env.JWT_SECRET || '',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@uzbookstore.uz',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
};

if (!config.jwtSecret || config.jwtSecret === 'change-me') {
  if (config.env === 'production') {
    console.error('FATAL: set a strong JWT_SECRET in production.');
    process.exit(1);
  }
  config.jwtSecret = 'dev-only-secret-do-not-use-in-production';
  console.warn('[config] JWT_SECRET not set - using insecure dev secret.');
}
