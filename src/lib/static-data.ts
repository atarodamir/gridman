// Static catalog data — no database needed.
// All products, brands, categories, blog posts, and bundles are hardcoded
// so the homepage renders on Vercel without DATABASE_URL.

import type { ProductCardData } from "@/components/product-card";
import type { DealProduct } from "@/components/daily-deal";
import type { Bundle } from "@/components/bundle-card";
import type { SimpleProduct } from "@/components/product-extras";

// ─── Brands ────────────────────────────────────────────────────────
export interface StaticBrand {
  id: string;
  name: string;
  slug: string;
  logo: string;
  country: string;
  description: string;
  _count: { products: number };
}

export const BRANDS: StaticBrand[] = [
  {
    id: "b1",
    name: "Apple",
    slug: "apple",
    logo: "/brands/apple.png",
    country: "آمریکا",
    description: "شرکت اپل، سازنده آیفون، مک‌بوک و آی‌پد؛ پیشرو در طراحی و فناوری موبایل.",
    _count: { products: 5 },
  },
  {
    id: "b2",
    name: "Samsung",
    slug: "samsung",
    logo: "/brands/samsung.png",
    country: "کره جنوبی",
    description: "سامسونگ، بزرگ‌ترین سازنده گوشی اندرویدی جهان با سری پرچم‌دار Galaxy S و Galaxy Z تاشو.",
    _count: { products: 4 },
  },
  {
    id: "b3",
    name: "Xiaomi",
    slug: "xiaomi",
    logo: "/brands/xiaomi.png",
    country: "چین",
    description: "شیائومی، برند ارزش‌محور با سری Mi و Redmi؛ بهترین نسبت قیمت به کیفیت در بازار ایران.",
    _count: { products: 3 },
  },
];

// ─── Categories ────────────────────────────────────────────────────
export interface StaticCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  _count: { products: number };
}

export const CATEGORIES: StaticCategory[] = [
  {
    id: "c1",
    name: "گوشی پرچم‌دار",
    slug: "flagship",
    description: "بهترین و قدرتمندترین گوشی‌های بازار برای کاربران حرفه‌ای.",
    icon: "Crown",
    _count: { products: 9 },
  },
  {
    id: "c2",
    name: "گوشی میان‌رده",
    slug: "midrange",
    description: "گوشی‌های اقتصادی با مشخصات مناسب و قیمت کاربردی.",
    icon: "Smartphone",
    _count: { products: 3 },
  },
  {
    id: "c3",
    name: "لوازم جانبی",
    slug: "accessories",
    description: "شارژر، قاب، گلس و هدفون اورجینال.",
    icon: "Package",
    _count: { products: 0 },
  },
];

// ─── Products (12) ──────────────────────────────────────────────────
// Prices: USD MSRP × 300,000 Toman/USD = USD × 3,000,000 Rial
export interface StaticProduct extends ProductCardData {
  brand: { name: string } | null;
  category: { name: string; slug: string } | null;
}

function specs(obj: Record<string, string>): string {
  return JSON.stringify(obj);
}

function imgs(arr: string[]): string {
  return JSON.stringify(arr);
}

export const PRODUCTS: StaticProduct[] = [
  {
    id: "p1",
    name: "آیفون ۱۶ پرو ۲۵۶ گیگابایت",
    slug: "iphone-16-pro-256",
    sku: "APL-IP16P-256",
    description:
      "آیفون ۱۶ پرو با تراشه A18 Pro، نمایشگر ۶.۳ اینچی Super Retina XDR و دوربین اصلی ۴۸ مگاپیکسل، در ApplePlus اصفهان با گارانتی ۱۸ ماهه و قیمت روز عرضه می‌شود.",
    longDescription:
      "آیفون ۱۶ پرو نسل جدید پرچم‌داران اپل است که با تراشه ۳ نانومتری A18 Pro، عملکرد بی‌رقیب در بازی‌های سنگین و هوش مصنوعی را ارائه می‌کند.",
    brand: { name: "Apple" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 3297000000,
    discountPrice: 3132000000,
    stock: 12,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: true,
    isAvailable: true,
    images: imgs(["/products/iphone-16-pro.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۳ اینچ Super Retina XDR، ۱۲۰Hz",
      تراشه: "Apple A18 Pro ۳nm",
      رم: "۸ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۴۸ مگاپیکسل + ۴۸ فوق‌عریض + ۱۲ تله‌با",
      باتری: "۳۵۸۲ میلی‌آمپر",
      "سیستم عامل": "iOS 18",
      وزن: "۱۹۹ گرم",
    }),
    ratingAvg: 4.8,
    ratingCount: 127,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p2",
    name: "سامسونگ گلکسی S25 اولترا ۵۱۲ گیگابایت",
    slug: "samsung-galaxy-s25-ultra-512",
    sku: "SAM-S25U-512",
    description:
      "گلکسی S25 اولترا با تراشه Snapdragon 8 Elite، نمایشگر ۶.۹ اینچی AMOLED و دوربین ۲۰۰ مگاپیکسلی، قدرتمندترین گوشی اندرویدی برای عکاسی و بازی است.",
    longDescription:
      "گلکسی S25 اولترا پرچم‌دار سامسونگ در سال ۲۰۲۵ با تراشه اسنپدراگون ۸ Elite و قلم S Pen داخلی عرضه می‌شود.",
    brand: { name: "Samsung" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 4257000000,
    discountPrice: 4044000000,
    stock: 8,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: true,
    isAvailable: true,
    images: imgs(["/products/galaxy-s25-ultra.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۹ اینچ QHD+ AMOLED، ۱۲۰Hz",
      تراشه: "Snapdragon 8 Elite ۳nm",
      رم: "۱۲ گیگابایت",
      حافظه: "۵۱۲ گیگابایت",
      "دوربین اصلی": "۲۰۰ مگاپیکسل + ۵۰ فوق‌عریض + ۱۰ تله‌با + ۵۰ پریسکوپ",
      باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۴۵ وات",
      "سیستم عامل": "Android 15 (One UI 7)",
      وزن: "۲۱۸ گرم",
    }),
    ratingAvg: 4.7,
    ratingCount: 89,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p3",
    name: "آیفون ۱۶ ۲۵۶ گیگابایت",
    slug: "iphone-16-256",
    sku: "APL-IP16-256",
    description:
      "آیفون ۱۶ با تراشه A18، نمایشگر ۶.۱ اینچی و دوربین ۴۸ مگاپیکسلی، بهترین انتخاب کاربرانی است که یک آیفون قدرتمند با قیمت مناسب می‌خواهند.",
    longDescription:
      "آیفون ۱۶ با تراشه A18 ۳ نانومتری، کنترل دوربین سخت‌افزاری جدید و Apple Intelligence، تجربه‌ای کامل از آیفون را با قیمتی معقول‌تر ارائه می‌دهد.",
    brand: { name: "Apple" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 2697000000,
    discountPrice: 2589000000,
    stock: 15,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: true,
    isAvailable: true,
    images: imgs(["/products/iphone-16.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz",
      تراشه: "Apple A18 ۳nm",
      رم: "۸ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۴۸ مگاپیکسل + ۱۲ فوق‌عریض",
      باتری: "۳۵۶۱ میلی‌آمپر",
      "سیستم عامل": "iOS 18",
      وزن: "۱۷۰ گرم",
    }),
    ratingAvg: 4.6,
    ratingCount: 64,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p4",
    name: "شیائومی ردمی نوت ۱۴ پرو ۲۵۶ گیگابایت",
    slug: "xiaomi-redmi-note-14-pro-256",
    sku: "XIA-RN14P-256",
    description:
      "ردمی نوت ۱۴ پرو با صفحه AMOLED ۱۲۰ هرتزی، شارژ سریع ۶۷ وات و دوربین ۲۰۰ مگاپیکسلی، بهترین گوشی میان‌رده ۲۰۲۵ است.",
    longDescription:
      "شیائومی ردمی نوت ۱۴ پرو با طراحی شیشه‌ای، نمایشگر AMOLED با نرخ ۱۲۰ هرتز و باتری ۵۵۰۰ میلی‌آمپر با شارژ سریع ۶۷ واتی، در رده میان‌رده بازار بدون رقیب است.",
    brand: { name: "Xiaomi" },
    category: { name: "گوشی میان‌رده", slug: "midrange" },
    price: 990000000,
    discountPrice: 920000000,
    stock: 23,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 12,
    isFeatured: true,
    isAvailable: true,
    images: imgs(["/products/redmi-note-14-pro.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۲۰Hz",
      تراشه: "MediaTek Dimensity 7300-Ultra",
      رم: "۸ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۲۰۰ مگاپیکسل + ۸ فوق‌عریض + ۲ ماکرو",
      باتری: "۵۵۰۰ میلی‌آمپر، شارژ ۶۷ وات",
      "سیستم عامل": "Android 14 (HyperOS)",
      وزن: "۱۹۰ گرم",
    }),
    ratingAvg: 4.5,
    ratingCount: 156,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p5",
    name: "سامسونگ گلکسی S25 ۲۵۶ گیگابایت",
    slug: "samsung-galaxy-s25-256",
    sku: "SAM-S25-256",
    description:
      "گلکسی S25 با تراشه Snapdragon 8 Elite، صفحه ۶.۲ اینچی و دوربین ۵۰ مگاپیکسلی، نسخه فشرده و قدرتمند پرچم‌داران سامسونگ است.",
    longDescription:
      "سامسونگ گلکسی S25 نسخه استاندارد پرچم‌داران ۲۰۲۵ سامسونگ است که در بدنه فشرده ۶.۲ اینچی، تمام قدرت اسنپدراگون ۸ Elite را جا داده.",
    brand: { name: "Samsung" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 2697000000,
    discountPrice: 2562000000,
    stock: 10,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/galaxy-s25.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۲ اینچ FHD+ AMOLED، ۱۲۰Hz",
      تراشه: "Snapdragon 8 Elite ۳nm",
      رم: "۱۲ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۵۰ مگاپیکسل + ۱۲ فوق‌عریض + ۱۰ تله‌با",
      باتری: "۴۰۰۰ میلی‌آمپر، شارژ ۲۵ وات",
      "سیستم عامل": "Android 15 (One UI 7)",
      وزن: "۱۶۷ گرم",
    }),
    ratingAvg: 4.6,
    ratingCount: 52,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p6",
    name: "آیفون ۱۵ ۱۲۸ گیگابایت",
    slug: "iphone-15-128",
    sku: "APL-IP15-128",
    description:
      "آیفون ۱۵ با پورت USB-C، دوربین ۴۸ مگاپیکسلی و تراشه A16 Bionic، انتخابی اقتصادی از خانواده آیفون است.",
    longDescription:
      "آیفون ۱۵ نسل قبلی خانواده آیفون با پورت USB-C و دوربین ۴۸ مگاپیکسلی، گزینه‌ای اقتصادی برای ورود به دنیای اپل است.",
    brand: { name: "Apple" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 2097000000,
    discountPrice: 2013000000,
    stock: 6,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/iphone-15.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz",
      تراشه: "Apple A16 Bionic",
      رم: "۶ گیگابایت",
      حافظه: "۱۲۸ گیگابایت",
      "دوربین اصلی": "۴۸ مگاپیکسل + ۱۲ فوق‌عریض",
      باتری: "۳۳۴۹ میلی‌آمپر",
      "سیستم عامل": "iOS 18",
      وزن: "۱۷۱ گرم",
    }),
    ratingAvg: 4.5,
    ratingCount: 41,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p7",
    name: "آیفون ۱۶ پرو مکس ۵۱۲ گیگابایت",
    slug: "iphone-16-pro-max-512",
    sku: "APL-IP16PM-512",
    description:
      "آیفون ۱۶ پرو مکس با بزرگ‌ترین نمایشگر ۶.۹ اینچی، باتری قدرتمند و دوربین حرفه‌ای، غول‌پیکرترین پرچم‌دار اپل است.",
    longDescription:
      "آیفون ۱۶ پرو مکس با نمایشگر ۶.۹ اینچی، باتری بزرگ‌تر و دوربین ۴۸ مگاپیکسلی، انتخاب نهایی عکاسان و گیمرهای حرفه‌ای است.",
    brand: { name: "Apple" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 3597000000,
    discountPrice: 3489000000,
    stock: 5,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/iphone-16-pro-max-512.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۹ اینچ Super Retina XDR، ۱۲۰Hz",
      تراشه: "Apple A18 Pro ۳nm",
      رم: "۸ گیگابایت",
      حافظه: "۵۱۲ گیگابایت",
      "دوربین اصلی": "۴۸ مگاپیکسل + ۴۸ فوق‌عریض + ۱۲ تله‌با ۵x",
      باتری: "۴۶۸۵ میلی‌آمپر",
      "سیستم عامل": "iOS 18",
      وزن: "۲۲۷ گرم",
    }),
    ratingAvg: 4.9,
    ratingCount: 78,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p8",
    name: "سامسونگ گلکسی S25 پلاس ۲۵۶ گیگابایت",
    slug: "samsung-galaxy-s25-plus-256",
    sku: "SAM-S25P-256",
    description:
      "گلکسی S25 پلاس با صفحه ۶.۷ اینچی AMOLED، باتری ۴۹۰۰ میلی‌آمپر و تراشه Snapdragon 8 Elite، نسخه میانی پرچم‌داران سامسونگ است.",
    longDescription:
      "گلکسی S25 پلاس با نمایشگر بزرگ‌تر و باتری قدرتمندتر نسبت به نسخه استاندارد، تعادل بین اندازه و عملکرد را ارائه می‌دهد.",
    brand: { name: "Samsung" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 2997000000,
    discountPrice: 2907000000,
    stock: 7,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/galaxy-s25-plus-256.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۷ اینچ QHD+ AMOLED، ۱۲۰Hz",
      تراشه: "Snapdragon 8 Elite ۳nm",
      رم: "۱۲ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۵۰ مگاپیکسل + ۱۰ فوق‌عریض + ۱۰ تله‌با",
      باتری: "۴۹۰۰ میلی‌آمپر، شارژ ۴۵ وات",
      "سیستم عامل": "Android 15 (One UI 7)",
      وزن: "۱۹۰ گرم",
    }),
    ratingAvg: 4.7,
    ratingCount: 45,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p9",
    name: "شیائومی 14T پرو ۲۵۶ گیگابایت",
    slug: "xiaomi-14t-pro-256",
    sku: "XIA-14TP-256",
    description:
      "شیائومی 14T پرو با تراشه Dimensity 9300+, دوربین لایکا و شارژ ۱۲۰ وات، پرچم‌دار اقتصادی با مشخصات حرفه‌ای است.",
    longDescription:
      "شیائومی 14T پرو با همکاری لایکا، دوربین حرفه‌ای و شارژ فوق‌سریع ۱۲۰ واتی، یکی از بهترین ارزش‌های بازار است.",
    brand: { name: "Xiaomi" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 1950000000,
    discountPrice: 1852000000,
    stock: 9,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 12,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/xiaomi-14t-pro-256.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۴۴Hz",
      تراشه: "MediaTek Dimensity 9300+",
      رم: "۱۲ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۵۰ مگاپیکسل لایکا + ۵۰ فوق‌عریض + ۱۲ تله‌با",
      باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۱۲۰ وات",
      "سیستم عامل": "Android 14 (HyperOS)",
      وزن: "۲۰۴ گرم",
    }),
    ratingAvg: 4.6,
    ratingCount: 38,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p10",
    name: "آیفون ۱۴ ۱۲۸ گیگابایت",
    slug: "iphone-14-128",
    sku: "APL-IP14-128",
    description:
      "آیفون ۱۴ با تراشه A15 Bionic، دوربین ۱۲ مگاپیکسلی و باتری همه‌روزه، انتخابی اقتصادی از خانواده آیفون است.",
    longDescription:
      "آیفون ۱۴ نسل دو سال پیش اپل، با قیمت مناسب و عملکرد کافی برای کاربران عادی، گزینه‌ای اقتصادی است.",
    brand: { name: "Apple" },
    category: { name: "گوشی پرچم‌دار", slug: "flagship" },
    price: 1797000000,
    discountPrice: 1743000000,
    stock: 4,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 18,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/iphone-14-128.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۱ اینچ Super Retina XDR، ۶۰Hz",
      تراشه: "Apple A15 Bionic",
      رم: "۶ گیگابایت",
      حافظه: "۱۲۸ گیگابایت",
      "دوربین اصلی": "۱۲ مگاپیکسل + ۱۲ فوق‌عریض",
      باتری: "۳۲۷۹ میلی‌آمپر",
      "سیستم عامل": "iOS 18",
      وزن: "۱۷۲ گرم",
    }),
    ratingAvg: 4.4,
    ratingCount: 29,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p11",
    name: "سامسونگ گلکسی A55 ۱۲۸ گیگابایت",
    slug: "samsung-galaxy-a55-128",
    sku: "SAM-A55-128",
    description:
      "گلکسی A55 با صفحه Super AMOLED ۱۲۰ هرتزی، بدنه آلومینیومی و IP67، بهترین گوشی میان‌رده سامسونگ است.",
    longDescription:
      "گلکسی A55 میان‌رده محبوب سامسونگ با بدنه شیشه‌ای، ضدآب IP67 و نمایشگر AMOLED ۱۲۰Hz، انتخابی عالی برای بودجه متوسط است.",
    brand: { name: "Samsung" },
    category: { name: "گوشی میان‌رده", slug: "midrange" },
    price: 1200000000,
    discountPrice: 1140000000,
    stock: 14,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 12,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/galaxy-a55-128.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۶ اینچ Super AMOLED، ۱۲۰Hz",
      تراشه: "Exynos 1480",
      رم: "۸ گیگابایت",
      حافظه: "۱۲۸ گیگابایت",
      "دوربین اصلی": "۵۰ مگاپیکسل + ۱۲ فوق‌عریض + ۵ ماکرو",
      باتری: "۵۰۰۰ میلی‌آمپر، شارژ ۲۵ وات",
      "سیستم عامل": "Android 14 (One UI 6.1)",
      وزن: "۲۰۹ گرم",
    }),
    ratingAvg: 4.5,
    ratingCount: 67,
    priceValidUntil: "2026-01-31",
  },
  {
    id: "p12",
    name: "شیائومی ردمی نوت ۱۳ پرو ۲۵۶ گیگابایت",
    slug: "xiaomi-redmi-note-13-pro-256",
    sku: "XIA-RN13P-256",
    description:
      "ردمی نوت ۱۳ پرو با دوربین ۲۰۰ مگاپیکسلی، شارژ ۶۷ وات و صفحه AMOLED، بهترین ارزش خرید زیر ۱۰۰ میلیون تومان است.",
    longDescription:
      "شیائومی ردمی نوت ۱۳ پرو با دوربین ۲۰۰ مگاپیکسلی و شارژ سریع، یکی از بهترین ارزش‌های بازار میان‌رده است.",
    brand: { name: "Xiaomi" },
    category: { name: "گوشی میان‌رده", slug: "midrange" },
    price: 840000000,
    discountPrice: 798000000,
    stock: 18,
    currency: "IRR",
    condition: "new",
    warrantyMonths: 12,
    isFeatured: false,
    isAvailable: true,
    images: imgs(["/products/redmi-note-13-pro-256.png"]),
    specs: specs({
      "صفحه نمایش": "۶.۶۷ اینچ AMOLED، ۱۲۰Hz",
      تراشه: "Snapdragon 7s Gen 2",
      رم: "۸ گیگابایت",
      حافظه: "۲۵۶ گیگابایت",
      "دوربین اصلی": "۲۰۰ مگاپیکسل + ۸ فوق‌عریض + ۲ ماکرو",
      باتری: "۵۱۰۰ میلی‌آمپر، شارژ ۶۷ وات",
      "سیستم عامل": "Android 13 (MIUI 14)",
      وزن: "۱۸۷ گرم",
    }),
    ratingAvg: 4.5,
    ratingCount: 93,
    priceValidUntil: "2026-01-31",
  },
];

// ─── Derived helpers ──────────────────────────────────────────────
export function getFeaturedProductsStatic(): StaticProduct[] {
  return PRODUCTS.filter((p) => p.isFeatured);
}

export function getAllProductsStatic(): StaticProduct[] {
  return PRODUCTS;
}

export function getDailyDealStatic(): DealProduct | null {
  return PRODUCTS.find((p) => p.discountPrice) ?? null;
}

export function getNewArrivalsStatic(): SimpleProduct[] {
  // Reverse order = newest first (simulated)
  return [...PRODUCTS].reverse().slice(0, 8);
}

export function getBestSellersStatic(): SimpleProduct[] {
  return [...PRODUCTS]
    .sort((a, b) => b.ratingCount - a.ratingCount)
    .slice(0, 8)
    .map((p, i) => ({ ...p, rank: i + 1 }));
}

// ─── Blog Posts (static) ──────────────────────────────────────────
export interface StaticBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover: string;
  author: string;
  authorBio: string;
  publishedAt: string;
  readMinutes: number;
  content: string;
}

export const BLOG_POSTS: StaticBlogPost[] = [
  {
    id: "bp1",
    title: "راهنمای خرید گوشی تا ۱۰۰ میلیون تومان در ۱۴۰۴",
    slug: "best-phone-under-100-million-toman-1404",
    excerpt:
      "اگر بودجه‌ای تا ۱۰۰ میلیون تومان برای خرید گوشی دارید، در این راهنما بهترین گزینه‌های ۱۴۰۴ را با مقایسه مشخصات و قیمت بررسی می‌کنیم.",
    cover: "/blog/buying-guide.jpg",
    author: "مهندس امیر حیدری",
    authorBio: "کارشناس موبایل با ۱۵ سال تجربه در بازار موبایل ایران و اصفهان.",
    publishedAt: "2025-03-15",
    readMinutes: 6,
    content: "# راهنمای خرید...",
  },
  {
    id: "bp2",
    title: "مقایسه iPhone 16 Pro و Samsung Galaxy S25 Ultra: کدام بهتر است؟",
    slug: "iphone-16-pro-vs-samsung-s25-ultra",
    excerpt:
      "مقایسه تخصصی دو پرچم‌دار ۲۰۲۵: آیفون ۱۶ پرو و گلکسی S25 اولترا. دوربین، باتری، نمایشگر، عملکرد و قیمت — همه را با داده واقعی بررسی کردیم.",
    cover: "/blog/iphone-vs-samsung.jpg",
    author: "مهندس امیر حیدری",
    authorBio: "کارشناس موبایل با ۱۵ سال تجربه در بازار موبایل ایران و اصفهان.",
    publishedAt: "2025-04-02",
    readMinutes: 8,
    content: "# iPhone 16 Pro vs S25 Ultra...",
  },
];

// ─── Bundles (static) ─────────────────────────────────────────────
export const BUNDLES_STATIC: Bundle[] = [
  {
    id: "bu1",
    name: "iPhone 16 Pro Complete",
    slug: "iphone-16-pro-complete",
    description: "آیفون ۱۶ پرو + قاب + شارژر MagSafe — بسته کامل با ۱۲٪ تخفیف",
    discountPercent: 12,
    price: 3090000000,
    image: null,
    items: [
      {
        productId: "p1",
        quantity: 1,
        product: {
          id: "p1",
          name: "آیفون ۱۶ پرو ۲۵۶",
          slug: "iphone-16-pro-256",
          images: imgs(["/products/iphone-16-pro.png"]),
          price: 3132000000,
        },
      },
    ],
  },
  {
    id: "bu2",
    name: "Galaxy S25 Ultra Pack",
    slug: "galaxy-s25-ultra-pack",
    description: "گلکسی S25 اولترا + Buds3 + شارژر ۴۵ وات — بسته پرچم‌دار با ۱۵٪ تخفیف",
    discountPercent: 15,
    price: 3440000000,
    image: null,
    items: [
      {
        productId: "p2",
        quantity: 1,
        product: {
          id: "p2",
          name: "گلکسی S25 اولترا",
          slug: "samsung-galaxy-s25-ultra-512",
          images: imgs(["/products/galaxy-s25-ultra.png"]),
          price: 4044000000,
        },
      },
    ],
  },
  {
    id: "bu3",
    name: "Redmi Budget Bundle",
    slug: "redmi-budget-bundle",
    description: "ردمی نوت ۱۴ پرو + قاب + گلس — بسته اقتصادی با ۱۰٪ تخفیف",
    discountPercent: 10,
    price: 828000000,
    image: null,
    items: [
      {
        productId: "p4",
        quantity: 1,
        product: {
          id: "p4",
          name: "ردمی نوت ۱۴ پرو",
          slug: "xiaomi-redmi-note-14-pro-256",
          images: imgs(["/products/redmi-note-14-pro.png"]),
          price: 920000000,
        },
      },
    ],
  },
];
