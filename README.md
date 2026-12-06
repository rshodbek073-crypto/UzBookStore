# UzBookStore - premium onlayn kitob do'koni

React + Vite + Tailwind (frontend) · Node.js + Express (backend) · PostgreSQL · Telegram Bot API.

```
uzbookstore/
├─ backend/            Express API
│  └─ src/
│     ├─ config.js, server.js
│     ├─ db/           schema.sql (migration), migrate.js, seed.js, pool.js
│     ├─ routes/       catalog.js, orders.js, auth.js, admin.js
│     ├─ services/     telegram.js, cover.js
│     └─ middleware/   auth.js (JWT), validate.js (zod)
├─ frontend/           React app
│  └─ src/ components/ pages/ pages/admin/ context/ services/ lib/
└─ docker-compose.yml  (local PostgreSQL)
```

## 1. Talab qilinadi
Node.js 20+, PostgreSQL 14+ (yoki `docker compose up -d`).

## 2. Mahalliy ishga tushirish

```bash
# PostgreSQL (Docker bo'lsa)
docker compose up -d

# Backend
cd backend
cp .env.example .env        # .env ni to'ldiring (pastga qarang)
npm install
npm run setup               # jadvallar + 24 ta kitob + admin foydalanuvchi
npm run dev                 # http://localhost:4000

# Frontend (yangi terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Admin panel: `http://localhost:5173/admin` - `.env` dagi `ADMIN_EMAIL` / `ADMIN_PASSWORD` bilan kiring.
Parolni o'zgartirish uchun `.env` da yangilang va `npm run seed` ni qayta ishga tushiring.

> `ADMIN_PASSWORD` ni o'rnatmasangiz admin yaratilmaydi (xavfsizlik uchun standart parol yo'q).

## 3. Telegram botni ulash (mavjud botingiz)

1. **Token**: @BotFather → botingizni tanlang → `API Token` → nusxalang → `TELEGRAM_BOT_TOKEN=`.
2. **Chat ID**: botingizga Telegramda `/start` yozing (guruhga yubormoqchi bo'lsangiz, botni guruhga qo'shing va guruhda biror xabar yozing). Keyin brauzerda oching:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
   Javobdagi `"chat":{"id": ...}` raqami = `TELEGRAM_CHAT_ID` (guruhlar uchun manfiy son, masalan `-100123...`).
3. `.env` ni saqlab, backendni qayta ishga tushiring. `http://localhost:4000/api/health` → `"telegram": true` bo'lishi kerak.
4. Test buyurtma bering - administratorga xabar + kitob muqovalari keladi.

Muhim:
- Token faqat backendda (`.env`) saqlanadi, frontendga hech qachon chiqmaydi.
- Muqovalar Telegramga **fayl sifatida yuklab** yuboriladi (`sendPhoto` / `sendMediaGroup`), shuning uchun localhost'da ham ishlaydi va ommaviy URL talab qilinmaydi.
- Telegram xatosi buyurtmani buzmaydi: buyurtma avval bazaga saqlanadi, xatolik server logiga yoziladi. Admin panelda har bir buyurtmada Telegram yuborilgan/yuborilmaganligi ko'rinadi.
- Vaqt `Asia/Tashkent` zonasida ko'rsatiladi; bazada `timestamptz` (UTC) sifatida saqlanadi.

## 4. Xavfsizlik
- Narxlar va jami summa backendda bazadagi narxlardan hisoblanadi (frontenddagi narxga ishonilmaydi).
- Buyurtma `idempotency_key` bilan himoyalangan: qayta bosish/qayta yuborish dublikat yaratmaydi.
- Ombor tranzaksiyada qulflanadi (`FOR UPDATE`); bekor qilinganda kitoblar omborga qaytadi.
- Barcha kiruvchi ma'lumotlar `zod` bilan tekshiriladi, admin marshrutlari JWT bilan himoyalangan, login uchun rate-limit, `helmet`, CORS cheklovi.
- Rasm yuklash: faqat JPG/PNG/WEBP, 5 MB gacha, tasodifiy fayl nomi.

## 5. Deploy

**Backend (Render / Railway / VPS)**
1. PostgreSQL yarating (Render, Neon, Supabase yoki VPS). `DATABASE_URL` ni oling; SSL talab qilinsa `DATABASE_SSL=true`.
2. Muhit o'zgaruvchilari: `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` (uzun tasodifiy), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `CORS_ORIGIN=https://sizning-domen.uz`, `PUBLIC_API_URL=https://api.sizning-domen.uz`.
3. Build: `npm install`, Start: `npm start`. Birinchi marta bir martalik: `npm run setup`.
4. **Yuklangan rasmlar** `backend/uploads` papkasida saqlanadi. Render/Railway'da diskni *persistent volume* sifatida ulang (aks holda qayta deploydan keyin yo'qoladi), yoki VPS ishlating.

**Frontend (Vercel / Netlify / Cloudflare Pages / nginx)**
1. `frontend/.env` da `VITE_API_URL=https://api.sizning-domen.uz`.
2. `npm run build` → `dist/` papkasini joylang.
3. SPA uchun barcha yo'llarni `index.html` ga yo'naltiring (Netlify: `/* /index.html 200`; Vercel: rewrite; nginx: `try_files $uri /index.html;`).

**VPS (nginx + pm2) qisqacha**: backend `pm2 start src/server.js --name uzbookstore`; nginx `api.` subdomenini `localhost:4000` ga proxy qiladi; `dist/` ni statik beradi; HTTPS uchun certbot.

## 6. Kontaktlar
Footerdagi telefon, email va ijtimoiy tarmoq havolalari `frontend/src/components/Footer.jsx` da - o'zingiznikiga almashtiring.

## 7. Eslatma
Demo kitoblar uchun muqovalar backend tomonidan avtomatik chiziladi (`services/cover.js`, `sharp` orqali PNG), shuning uchun hech qanday tashqi rasm havolasi buzilmaydi. Haqiqiy muqovalarni admin paneldan yuklashingiz mumkin.
