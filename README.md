# ApplePlus — فروشگاه موبایل اورجینال اصفهان

فروشگاه اینترنتی موبایل اورجینال ApplePlus در اصفهان، خیابان فردوسی، با تمرکز ویژه بر **SEO + GEO + AIO** (بهینه‌سازی برای موتورهای سنتی Google، AI Overviews، ChatGPT و سایر موتورهای هوش مصنوعی).

> برند ApplePlus با بیش از ۳۴۰ هزار دنبال‌کننده در اینستاگرام، مرجع آنلاین خرید موبایل در ایران است.

## تکنولوژی

- **Framework**: Next.js 16 (App Router) + TypeScript 5 + Turbopack
- **Styling**: Tailwind CSS 4 + shadcn/ui (New York) + Lucide icons
- **Database**: Prisma ORM + SQLite
- **State**: Zustand (سبد خرید با persist) + TanStack Query
- **Forms**: React Hook Form + Zod
- **Animation**: Framer Motion
- **Font**: Vazirmatn (RTL کامل)
- **Theme**: next-themes (روشن/تاریک)
- **AI/Image**: z-ai-web-dev-sdk (backend only)

## استانداردهای SEO / GEO / AIO پیاده‌سازی‌شده

### SEO (پایه فنی)
- ✅ Metadata API کامل در `layout.tsx` و `page.tsx` (title template, OG, Twitter, robots googleBot, canonical, themeColor)
- ✅ `app/sitemap.ts` — sitemap داینامیک با `lastModified` واقعی از دیتابیس (محصولات، وبلاگ، برندها)
- ✅ `app/robots.ts` — اجازه صریح به AI crawlerها (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended, CohereAI, Meta-ExternalAgent, Amazonbot)
- ✅ `app/llms.txt` — فایل llms.txt برای معرفی ساختار سایت به LLM‌ها
- ✅ ISR برای صفحه اصلی (`revalidate: 3600`) — تعادل سرعت و به‌روزرسانی قیمت
- ✅ تصاویر با `next/image` + `priority` برای hero، lazy برای بقیه
- ✅ فونت Vazirmatn با `display: swap`

### JSON-LD (قلب GEO/AIO) — 7 اسکیما
اسکریپت‌ها به‌صورت `<script type="application/ld+json">` (نه next/script) تزریق می‌شوند:

| Schema | محل تزریق | توضیح |
|---|---|---|
| **Organization** | `layout.tsx` | معرفی برند، آدرس، contactPoint، sameAs (اینستاگرام) |
| **WebSite + SearchAction** | `layout.tsx` | قابلیت جستجو در سایت برای موتورها |
| **MobilePhoneStore** (LocalBusiness) | `layout.tsx` | آدرس، geo، openingHours، aggregateRating |
| **BreadcrumbList** | `page.tsx` | مسیر ناوبری خانه |
| **FAQPage** | `page.tsx` | ۶ سوال پرتکرار (قابل استخراج در AI Overviews و ChatGPT) |
| **ItemList** | `page.tsx` | لیست محصولات ویژه |
| **Product** | `page.tsx` | محصول hero با فیلدهای الزامی ۲۰۲۶: `sku`, `brand`, `offers` (price, priceCurrency, availability, **itemCondition**, **priceValidUntil**), `aggregateRating` |

### GEO — بهینه‌سازی برای موتورهای هوش مصنوعی
- ✅ **Answer-First**: هر بخش محتوایی با پاراگراف ۴۰-۶۰ کلمه‌ای شروع می‌شود که مستقیماً به سوال کاربر پاسخ می‌دهد (قابل استخراج توسط LLM)
- ✅ **ساختار مدولار محتوا**: H2/H3 توصیفی، جدول مقایسه مشخصات، لیست شماره‌دار
- ✅ **داده‌های عددی دقیق**: قیمت، ابعاد، وزن، ظرفیت باتری، مشخصات فنی کامل در `specs`
- ✅ **llms.txt**: توضیح دسته‌بندی‌ها، صفحات کلیدی، سیاست‌ها، FAQ برای LLMها
- ✅ **اجازه صریح به AI crawlerها** در robots.txt
- ✅ **محتوای تخصصی**: راهنمای خرید، مقایسه، مقالات «بهترین‌ها» با citation و داده‌های اصلی

### AIO — بهینه‌سازی برای AI Overviews
- ✅ **عنوان‌های توصیفی و سوال‌محور**: «آیفون ۱۶ پرو یا گلکسی S25 اولترا؟»
- ✅ **پوشش Query Fan-out**: بخش مقایسه، سوالات مختلف در FAQ
- ✅ **E-E-A-T**: صفحه درباره ما، نویسندگان وبلاگ با bio، نظرات واقعی مشتریان، badge اینماد و ساماندهی

## ساختار پوشه‌ها

```
src/
├── app/
│   ├── layout.tsx              # Root layout: Vazirmatn, RTL, metadata, Organization/WebSite/LocalBusiness JSON-LD
│   ├── page.tsx                 # Homepage with all sections + page JSON-LD
│   ├── globals.css             # Apple theme (blue #0071e3 + orange #ff6b00)
│   ├── sitemap.ts              # Dynamic sitemap
│   ├── robots.ts               # AI-crawler-friendly robots.txt
│   └── llms.txt/route.ts       # llms.txt for LLMs
│   └── api/
│       ├── products/route.ts   # GET (filter: featured/category/brand/q)
│       ├── products/[slug]/route.ts
│       ├── brands/route.ts
│       ├── categories/route.ts
│       ├── blog/route.ts
│       ├── blog/[slug]/route.ts
│       ├── used-phone/route.ts # POST estimator
│       └── reviews/route.ts
├── components/
│   ├── json-ld.tsx              # Reusable <JsonLd> + SiteJsonLd + LocalBusinessJsonLd
│   ├── hero.tsx                 # Hero with answer-first paragraph
│   ├── product-card.tsx         # Product card with add-to-cart
│   ├── cart-drawer.tsx          # Sheet-based cart UI
│   ├── faq-accordion.tsx        # FAQ accordion (RTL)
│   ├── used-phone-estimator.tsx # RHF + Zod form
│   ├── site-header.tsx          # Sticky header with glass + mobile menu
│   ├── site-footer.tsx          # Trust strip + footer columns
│   ├── theme-provider.tsx
│   └── theme-toggle.tsx
└── lib/
    ├── db.ts                    # Prisma singleton
    ├── seo.ts                   # All schema helpers + SITE constants
    ├── cart-store.ts            # Zustand cart with persist
    ├── format.ts                # Persian number + Toman formatting
    └── utils.ts                 # cn()
```

## نصب و راه‌اندازی

```bash
# 1. نصب پکیج‌ها
bun install

# 2. پیکربندی دیتابیس (SQLite — آماده)
bun run db:push        # اعمال schema
bun run prisma/seed.ts # seed داده‌های اولیه

# 3. اجرای dev server (پورت 3000)
bun run dev
```

سپس در **Preview Panel** سمت راست، صفحه را ببینید.

## نقشه راه توسعه بعدی

- [x] ✅ 100+ task تکمیل‌شده (۴ دسته از subagent + کار اصلی)
- [x] ✅ 19 JSON-LD schema (15 نوع مجزا) در صفحه اصلی
- [x] ✅ 17 بخش صفحه با id
- [x] ✅ AI chatbot، image search، buying guide، review summarizer، sentiment، FAQ generator
- [x] ✅ TTS (گوش دادن به محصول)، ASR (جستجوی صوتی)
- [x] ✅ PWA (service worker + install prompt)
- [x] ✅ WebSocket price-ticker mini-service (port 3003)
- [x] ✅ Admin NextAuth + CRUD APIs (products, orders, reviews, blog)
- [x] ✅ E-commerce backend: coupons, loyalty, order tracking, gift cards, bundles, warranties, returns, newsletters, price/stock alerts
- [x] ✅ Quick-view modal با نمودار قیمت + ماشین حساب اقساطی + TTS
- [x] ✅ ابزار Compare + Wishlist + Search autocomplete
- [x] ✅ Daily Deal + New Arrivals + Best Sellers + Bundle cards
- [x] ✅ Brand Story + Video Testimonials + Instagram Feed + Store Locator
- [x] ✅ Order Tracking widget + Trade-in Calculator
- [x] ✅ Price drop alert + Back-in-stock alert + Coupon input in cart
- [x] ✅ Skeletons, error boundary, 404, print styles, reduced-motion, focus trap, a11y

### صفحات پویا (آینده)
- [ ] صفحات پویا `/products/[slug]` با SSR + generateMetadata
- [ ] صفحه `/blog/[slug]` با Article JSON-LD
- [ ] پنل ادمین `/admin/*` UI (APIها آماده است)

## اسکریپت‌های مفید

```bash
bun run dev          # dev server
bun run lint         # ESLint
bun run db:push      # اعمال تغییرات schema
bun run db:generate  # regenerate Prisma Client
bun run prisma/seed.ts  # seed داده‌ها
```

## مجوز

© ۱۴۰۴ ApplePlus. تمامی حقوق محفوظ است.
