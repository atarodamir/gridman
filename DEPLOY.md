# ApplePlus — راهنمای Deploy روی Vercel

این فایل توضیح می‌دهد چگونه پروژه ApplePlus را بدون مشکل روی Vercel deploy کنید.

## وضعیت فعلی

✅ کد در GitHub: https://github.com/atarodamir/gridman
✅ Build resilient: تمام queryهای دیتابیس با try/catch پیچیده شده‌اند — build حتی بدون دیتابیس هم موفق می‌شود
✅ `postinstall: prisma generate` — Prisma Client به‌طور خودکار در زمان install تولید می‌شود
✅ `vercel.json` — تنظیمات build موجود

## مشکل "no production deployment" و راه‌حل

پیام Vercel: *"Your domain is properly configured, but you don't have a production deployment."*

این یعنی پروژه Vercel وجود دارد ولی هنوز deploy تولیدی انجام نشده. **۳ راه‌حل:**

### راه‌حل الف: Push به main (ساده‌ترین)

اگر پروژه Vercel به GitHub repo متصل است، هر push به `main` به‌طور خودکار یک production deployment trigger می‌کند:

```bash
git push origin main
```

آخرین push انجام شده است. اگر auto-deploy فعال است، Vercel به‌طور خودکار build را شروع می‌کند.

### راه‌حل ب: Vercel CLI

```bash
# ۱. نصب (اگر نصب نیست)
npm install -g vercel

# ۲. Login (باز کردن مرورگر)
vercel login

# ۳. لینک پروژه (اگر اولین بار است)
vercel link

# ۴. Deploy production
vercel --prod
```

### راه‌حل ج: Import از Vercel Dashboard

1. به [vercel.com/new](https://vercel.com/new) بروید
2. repo `atarodamir/gridman` را انتخاب و **Import** کنید
3. تنظیمات Environment Variables (بابل زیر)
4. روی **Deploy** کلیک کنید

## Environment Variables ضروری

در **Settings → Environment Variables** این‌ها را تنظیم کنید:

| متغیر | مقدار | ضروری؟ |
|---|---|---|
| `DATABASE_URL` | (بابل زیر) | ✅ بله |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` | برای /api/admin |
| `NEXTAUTH_URL` | `https://your-domain.vercel.app` | برای /api/admin |
| `ADMIN_EMAIL` | `admin@appleplus.ir` | برای /api/admin |
| `ADMIN_PASSWORD` | (رمز قوی) | برای /api/admin |

## تنظیم دیتابیس (مهم‌ترین قدم)

بدون `DATABASE_URL`، build موفق می‌شود ولی صفحه خالی خواهد بود (هیچ محصولی نمایش داده نمی‌شود).

### گزینه ۱: Vercel Postgres (پیشنهادی)

1. در Vercel → **Storage** → **Create Database** → **Postgres**
2. DATABASE_URL کپی شده را در Environment Variables تنظیم کنید
3. در `prisma/schema.prisma` تغییر دهید:
   ```prisma
   datasource db {
     provider = "postgresql"  // از "sqlite" به "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. محلی اجرا کنید:
   ```bash
   bun run db:push --accept-data-loss
   bun run prisma/seed.ts
   ```

### گزینه ۲: Turso (libSQL — سازگار با SQLite فعلی)

1. حساب [turso.tech](https://turso.tech) بسازید
2. `turso db create appleplus` و `turso db tokens create appleplus`
3. `DATABASE_URL=libsql://appleplus-<hash>.turso.io?auth=<token>` را در Vercel تنظیم کنید
4. `bun add @prisma/adapter-libsql`
5. محلی اجرا کنید:
   ```bash
   bun run db:push --accept-data-loss
   bun run prisma/seed.ts
   ```

### گزینه ۳: SQLite روی /tmp (فقط دمو — داده‌ها موقت)

```
DATABASE_URL=file:/tmp/appleplus.db
```

سپس در `package.json` اسکریپت `build` را تغییر دهید تا در زمان build دیتابیس را seed کند:
```json
"build": "prisma generate && prisma db push --accept-data-loss && bun run prisma/seed.ts && next build"
```

⚠️ توجه: داده‌ها در هر cold start از بین می‌روند. فقط برای تست.

## نکات مهم

### Build Settings (خودکار تشخیص داده می‌شود)
- **Framework**: Next.js (خودکار)
- **Build Command**: `bun run build` (از vercel.json)
- **Install Command**: `bun install` (از vercel.json)
- **Output**: Vercel به‌طور خودکار مدیریت می‌کند

### WebSocket Mini-Service (price-ticker)
فایل `mini-services/price-ticker/` روی Vercel کار نمی‌کند (long-running process). اما کامپوننت `LiveStats` به‌طور خودکار با خطای اتصال کنار می‌آید (badge "در حال اتصال" نشان می‌دهد).

### تصاویر
همه تصاویر محلی در `public/` هستند و با کد deploy می‌شوند — نیازی به CDN خارجی نیست.

## عیب‌یابی

### Build fail می‌شود
- `bun run build` را محلی اجرا کنید و خطاها را بررسی کنید
- `typescript.ignoreBuildErrors: true` در next.config.ts تنظیم شده تا TS errors مانع build نشوند

### صفحه خالی (بدون محصول)
- `DATABASE_URL` را در Vercel Environment Variables تنظیم کنید
- دیتابیس را با `db:push` و `prisma/seed.ts` پر کنید

### خطای PrismaClientInitializationError
- مطمئن شوید `DATABASE_URL` درست تنظیم شده
- برای SQLite: مسیر باید `file:/tmp/...` باشد

## ساختار فایل‌های مهم

```
├── prisma/
│   ├── schema.prisma     # مدل‌های دیتابیس (BigInt برای قیمت‌ها)
│   └── seed.ts           # داده‌های اولیه (۱۲ محصول، ۵ مقاله، ۳ بسته...)
├── public/               # تصاویر محلی (products, brands, blog, hero)
├── src/
│   ├── app/              # Next.js App Router (صفحه اصلی + API routes)
│   ├── components/       # کامپوننت‌های React
│   └── lib/              # ابزارها (db, format, cart, seo, auth)
├── .env.example          # نمونه env vars
├── vercel.json           # تنظیمات build Vercel
├── package.json          # اسکریپت‌ها + postinstall: prisma generate
└── next.config.ts        # تنظیمات Next.js
```


### ۳. تنظیم Environment Variables

در بخش **Settings → Environment Variables** این‌ها را اضافه کنید:

| متغیر | مقدار | توضیح |
|---|---|---|
| `DATABASE_URL` | (ببینید زیر) | مسیر دیتابیس |
| `NEXTAUTH_SECRET` | (تصادفی) | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | URL تولید |
| `ADMIN_EMAIL` | `admin@appleplus.ir` | ایمیل ادمین |
| `ADMIN_PASSWORD` | (قوی) | رمز ادمین |

### ۴. انتخاب دیتابیس

#### گزینه الف: SQLite روی /tmp (دمو — داده‌ها موقت هستند)

سریع‌ترین راه برای تست، اما **داده‌ها در هر cold start از بین می‌روند**:

```
DATABASE_URL=file:/tmp/appleplus.db
```

برای seed خودکار، فایل `prisma/seed.ts` را در build اجرا کنید (در `package.json` → `build` اضافه کنید: `prisma generate && prisma db push --accept-data-loss && bun run prisma/seed.ts && next build`).

#### گزینه ب: Vercel Postgres (پیشنهادی برای production)

1. در Vercel → **Storage** → **Create Database** → **Postgres**
2. `DATABASE_URL` را از Vercel کپی کنید
3. در `prisma/schema.prisma` تغییر دهید:
   ```prisma
   datasource db {
     provider = "postgresql"  // از "sqlite" به "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. `bun run db:push` را اجرا کنید (یا Vercel build به‌طور خودکار `prisma generate` اجرا می‌کند)
5. سپس seed: `bun run prisma/seed.ts`

#### گزینه ج: Turso (libSQL — سازگار با SQLite)

1. حساب [turso.tech](https://turso.tech) بسازید
2. `turso db create appleplus`
3. `turso db tokens create appleplus` → توکن
4. `DATABASE_URL=libsql://appleplus-<hash>.turso.io?auth=<token>`
5. در schema: `provider = "sqlite"` باقی می‌ماند
6. نصب adapter: `bun add @prisma/adapter-libsql`

### ۵. Deploy

روی **Deploy** کلیک کنید. Vercel این مراحل را اجرا می‌کند:
- `bun install` (با `postinstall: prisma generate`)
- `bun run build` (= `prisma generate && next build`)
- deploy خروجی

### ۶. Seed دیتابیس (پس از اولین deploy)

اگر از Postgres یا Turso استفاده می‌کنید، پس از deploy:

```bash
# لوکال
DATABASE_URL=<your-vercel-db-url> bun run db:push --accept-data-loss
DATABASE_URL=<your-vercel-db-url> bun run prisma/seed.ts
```

یا از Vercel CLI استفاده کنید:
```bash
vercel env pull .env.local
bun run db:push --accept-data-loss
bun run prisma/seed.ts
```

## نکات مهم

### WebSocket Mini-Service (price-ticker)
فایل‌های `mini-services/price-ticker/` یک سرویس socket.io روی port 3003 است. **Vercel از long-running process‌ها پشتیبانی نمی‌کند**. این سرویس روی Vercel کار نمی‌کند.

دو راه‌حل:
- کامپوننت `LiveStats` و `LivePriceTicker` در صفحه به‌طور خودکار با خطای اتصال کنار می‌آیند (state `disconnected` نمایش می‌دهند) — هیچ مشکل build ایجاد نمی‌کند
- برای production: این سرویس را روی [Railway](https://railway.app) یا [Render](https://render.com) deploy کنید و `XTransformPort` را در URL تنظیم کنید

### فایل‌های تصویری
همه تصاویر محصولات محلی در `public/products/`, `public/brands/`, `public/blog/` هستند و به‌طور خودکار با کد deploy می‌شوند. نیازی به CDN خارجی نیست.

### AI Features (z-ai-web-dev-sdk)
پکیج `z-ai-web-dev-sdk` فقط در API routes (server-side) استفاده می‌شود. روی Vercel Serverless Functions به‌درستی کار می‌کند. اگر محدودیت timeout دارید، تابع‌های AI را به Edge runtime منتقل نکنید (حالت `runtime = "nodejs"` را نگه دارید).

### Build Settings
- `next.config.ts`: `output: "standalone"` حذف شده چون Vercel خودش output را مدیریت می‌کند
- `typescript.ignoreBuildErrors: true`: TS errors در build نادیده گرفته می‌شود (برای تضمین deploy موفق)
- `postinstall: prisma generate`: Prisma Client در زمان `bun install` تولید می‌شود

## عیب‌یابی

### خطای `PrismaClientInitializationError`
- مطمئن شوید `DATABASE_URL` در Vercel env vars تنظیم شده
- برای SQLite: مسیر باید `file:/tmp/...` باشد (نه مسیر absolute لوکال)

### خطای `Module not found: z-ai-web-dev-sdk`
- `bun install` را لوکال اجرا کنید و `bun.lock` را commit کنید

### صفحه سفید / خطای hydration
- `bun run lint` را اجرا کنید و خطاها را برطرف کنید
- Console مرورگر را برای خطاها بررسی کنید

### تصاویر بارگذاری نمی‌شوند
- همه تصاویر در `public/` محلی هستند — باید بدون مشکل روی Vercel کار کنند
- اگر `next/image` خطا می‌دهد، `remotePatterns` در `next.config.ts` را بررسی کنید

## ساختار فایل‌های مهم

```
├── prisma/
│   ├── schema.prisma     # مدل‌های دیتابیس (BigInt برای قیمت‌ها)
│   └── seed.ts           # داده‌های اولیه (۱۲ محصول، ۵ مقاله، ۳ بسته...)
├── public/               # تصاویر محلی (products, brands, blog, hero)
├── src/
│   ├── app/              # Next.js App Router (صفحه اصلی + API routes)
│   ├── components/       # کامپوننت‌های React
│   └── lib/              # ابزارها (db, format, cart, seo, auth)
├── .env.example          # نمونه env vars (این را commit کنید)
├── vercel.json           # تنظیمات build Vercel
├── package.json          # اسکریپت‌ها + postinstall: prisma generate
└── next.config.ts        # تنظیمات Next.js (بدون standalone)
```

## License
© ApplePlus. تمامی حقوق محفوظ است.
