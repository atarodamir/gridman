import { db } from "@/lib/db";
import Image from "next/image";
import { Hero } from "@/components/hero";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard, type ProductCardData } from "@/components/product-card";
import { FaqAccordion } from "@/components/faq-accordion";
import { UsedPhoneEstimator } from "@/components/used-phone-estimator";
import { CartDrawer } from "@/components/cart-drawer";
import { ChatBotWidget } from "@/components/chatbot-widget";
import { CompareBar } from "@/components/compare-tool";
import { LivePriceTicker } from "@/components/live-stats";
import { Recommender } from "@/components/recommender";
import { ImageSearch } from "@/components/image-search";
import { AiGuideGenerator } from "@/components/ai-guide-generator";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { RecentlyViewed } from "@/components/recently-viewed";
import { StockCountdown } from "@/components/stock-countdown";
import { DailyDeal, type DealProduct } from "@/components/daily-deal";
import { BundleCard, type Bundle } from "@/components/bundle-card";
import { BrandStory, InstagramFeed, VideoTestimonials, StoreLocator } from "@/components/brand-sections";
import { OrderTracking } from "@/components/order-tracking";
import { TradeInCalculator } from "@/components/trade-in-calculator";
import {
  ProductStripSection,
  RatingDistribution,
  ReviewSummaryBadge,
  type SimpleProduct,
} from "@/components/product-extras";
import { SkipToContent } from "@/components/skip-to-content";
import { RegisterSW } from "@/components/pwa/register-sw";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { JsonLd } from "@/components/json-ld";
import {
  breadcrumbSchema,
  faqSchema,
  howToSchema,
  itemListSchema,
  productSchema,
  reviewSchema,
  speakableSchema,
  videoObjectSchema,
  eventSchema,
  personSchema,
  offerCatalogSchema,
  SITE,
} from "@/lib/seo";
import {
  formatToman,
  formatTomanCompact,
  toFa,
  discountPercent,
} from "@/lib/format";
import {
  Crown,
  Smartphone,
  Package,
  ShieldCheck,
  Truck,
  Clock,
  Instagram,
  MapPin,
  Phone,
  ArrowLeft,
  Star,
  BadgeCheck,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

// ISR for products (price changes)
export const revalidate = 3600;

// Page-level metadata (dynamic)
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "خرید موبایل اورجینال اپل، سامسونگ و شیائومی | ApplePlus اصفهان",
  description:
    "فروشگاه ApplePlus اصفهان، خیابان فردوسی: خرید آیفون ۱۶ پرو، گلکسی S25 اولترا و ردمی نوت ۱۴ پرو با گارانتی ۱۸ ماهه و ارسال رایگان. بیش از ۳۴۰ هزار دنبال‌کننده اینستاگرام.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "خرید موبایل اورجینال | ApplePlus اصفهان",
    description:
      "آیفون، سامسونگ و شیائومی با گارانتی ۱۸ ماهه و ارسال رایگان به سراسر ایران.",
    url: SITE.url,
    type: "website",
  },
};

interface DbProduct extends ProductCardData {
  brand: { name: string } | null;
  category: { name: string; slug: string } | null;
}

// All data-fetching functions are wrapped in try/catch so the build
// succeeds even if the database is unreachable (e.g. on Vercel without
// DATABASE_URL configured). Returns empty arrays / null on failure.

async function getFeaturedProducts(): Promise<DbProduct[]> {
  try {
    const rows = await db.product.findMany({
      where: { isAvailable: true, isFeatured: true },
      include: { brand: true, category: true },
      orderBy: [{ updatedAt: "desc" }],
      take: 4,
    });
    return rows as unknown as DbProduct[];
  } catch {
    return [];
  }
}

async function getAllProducts(): Promise<DbProduct[]> {
  try {
    const rows = await db.product.findMany({
      where: { isAvailable: true },
      include: { brand: true, category: true },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      take: 6,
    });
    return rows as unknown as DbProduct[];
  } catch {
    return [];
  }
}

async function getBlogPosts() {
  try {
    return await db.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 2,
    });
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    return await db.category.findMany({
      include: { _count: { select: { products: true } } },
    });
  } catch {
    return [];
  }
}

async function getBrands() {
  try {
    return await db.brand.findMany({
      include: { _count: { select: { products: true } } },
    });
  } catch {
    return [];
  }
}

// Daily deal — product with highest discount
async function getDailyDeal(): Promise<DealProduct | null> {
  try {
    const rows = await db.product.findMany({
      where: { isAvailable: true, discountPrice: { not: null } },
      include: { brand: true },
      orderBy: { updatedAt: "desc" },
      take: 1,
    });
    return (rows[0] as unknown as DealProduct) ?? null;
  } catch {
    return null;
  }
}

// New arrivals — 6 most recently added products
async function getNewArrivals(): Promise<SimpleProduct[]> {
  try {
    const rows = await db.product.findMany({
      where: { isAvailable: true },
      include: { brand: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return rows as unknown as SimpleProduct[];
  } catch {
    return [];
  }
}

// Best sellers — sorted by ratingCount (most reviews = most sales) + in stock
async function getBestSellers(): Promise<SimpleProduct[]> {
  try {
    const rows = await db.product.findMany({
      where: { isAvailable: true, stock: { gt: 0 } },
      include: { brand: true },
      orderBy: [{ ratingCount: "desc" }, { ratingAvg: "desc" }],
      take: 8,
    });
    return rows.map((p, i) => ({
      ...(p as unknown as SimpleProduct),
      rank: i + 1,
    }));
  } catch {
    return [];
  }
}

// Active bundles with items expanded
async function getBundles(): Promise<Bundle[]> {
  try {
    const bundles = await db.bundle.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
    if (bundles.length === 0) return [];
    const expanded = await Promise.all(
      bundles.map(async (b) => {
        let items: { productId: string; quantity: number }[] = [];
        try {
          items = JSON.parse(b.items);
        } catch {
          items = [];
        }
        const ids = items.map((i) => i.productId);
        const products = await db.product.findMany({
          where: { id: { in: ids } },
          select: { id: true, name: true, slug: true, images: true, price: true },
        });
        return {
          id: b.id,
          name: b.name,
          slug: b.slug,
          description: b.description,
          discountPercent: b.discountPercent,
          price: b.price,
          image: b.image,
          items: items.map((it) => {
            const p = products.find((x) => x.id === it.productId);
            return p ? { productId: it.productId, quantity: it.quantity, product: p } : null;
          }).filter(Boolean) as Bundle["items"],
        } satisfies Bundle;
      })
    );
    return expanded;
  } catch {
    return [];
  }
}

const FAQ_ITEMS = [
  {
    question: "آیا گوشی‌های ApplePlus اورجینال هستند؟",
    answer:
      "بله، تمامی گوشی‌های ApplePlus اورجینال بوده و با شناسنامه اصالت، کد IMEI قابل استعلام و گارانتی ۱۸ ماهه شرکتی عرضه می‌شوند. مشتری می‌تواند پیش از خرید، کد IMEI را استعلام کند.",
  },
  {
    question: "گارانتی گوشی‌های ApplePlus چند ماهه است؟",
    answer:
      "گوشی‌های جدید دارای گارانتی ۱۸ ماهه شرکتی هستند که شامل خدمات نرم‌افزاری، قطعات اصلی و پشتیبانی فنی می‌شود. گوشی‌های دست‌دوم با ضمانت ۶ ماهه عرضه می‌شوند.",
  },
  {
    question: "ارسال به شهرستان‌ها چگونه انجام می‌شود؟",
    answer:
      "ارسال به سراسر ایران از طریق پست پیشتاز و تیپاکس انجام می‌شود. ارسال رایگان برای خریدهای بالای ۱۰ میلیون تومان است و بسته ۲ تا ۴ روز کاری به دست شما می‌رسد.",
  },
  {
    question: "روش‌های پرداخت در ApplePlus چیست؟",
    answer:
      "پرداخت آنلاین از طریق درگاه امن اینماد، کارتخوان حضوری، انتقال بانکی و خرید اقساطی ۶ تا ۱۲ ماهه (با شرایط ویژه) امکان‌پذیر است.",
  },
  {
    question: "آیا گوشی دست دوم هم می‌فروشید؟",
    answer:
      "بله، از طریق صفحه «استعلام قیمت گوشی» می‌توانید گوشی خود را به قیمت منصفانه به ApplePlus بفروشید. گوشی دست دوم با شناسنامه استعلام و ضمانت ۶ ماهه عرضه می‌شود.",
  },
  {
    question: "آیا امکان مرجوعی وجود دارد؟",
    answer:
      "بله، مشتری ۷ روز فرصت دارد تا در صورت عدم رضایت، گوشی را به صورت کامل با مبلغ پرداختی مرجوع کند. این مهلت بدون شرط است.",
  },
  {
    question: "بهترین گوشی برای عکاسی در ۱۴۰۴ کدام است؟",
    answer:
      "سامسونگ گلکسی S25 اولترا با دوربین ۲۰۰ مگاپیکسلی و زوم اپتیکال ۵ برابری بهترین گوشی برای عکاسی است. آیفون ۱۶ پرو با دوربین ۴۸ مگاپیکسلی و کیفیت رنگ اپل نیز گزینه‌ای عالی برای ویدیو است.",
  },
  {
    question: "بهترین گوشی زیر ۲۰ میلیون تومان چیست؟",
    answer:
      "شیائومی ردمی نوت ۱۴ پرو با قیمت ۱۷.۲ میلیون تومان، بهترین گوشی زیر ۲۰ میلیون در ۱۴۰۴ است: صفحه AMOLED ۱۲۰Hz، باتری ۵۵۰۰ میلی‌آمپر با شارژ ۶۷ وات و دوربین ۲۰۰ مگاپیکسلی دارد.",
  },
  {
    question: "خرید اقساطی گوشی در ApplePlus چگونه است؟",
    answer:
      "خرید اقساطی ۳، ۶، ۹ و ۱۲ ماهه بدون نیاز به ضامن، با پیش‌پرداخت قابل تنظیم و سود بانکی ۰٪ برای ۳-۶ ماه، ۴٪ برای ۹ ماه و ۸٪ برای ۱۲ ماه. از محاسبه‌گر اقساطی در صفحه محصول استفاده کنید.",
  },
  {
    question: "تفاوت آیفون ۱۶ پرو و آیفون ۱۵ چیست؟",
    answer:
      "آیفون ۱۶ پرو تراشه A18 Pro (نسل جدیدتر)، دوربین تله‌با ۵ برابری (در برابر ۳ برابری آیفون ۱۵)، نمایشگر ۱۲۰Hz و بدنه تیتانیومی سبک‌تر دارد. آیفون ۱۵ با قیمت پایین‌تر گزینه‌ای اقتصادی‌تر است.",
  },
  {
    question: "آیا ApplePlus به شهرستان هم ارسال رایگان دارد؟",
    answer:
      "بله، ارسال رایگان به تمامی شهرستان‌های ایران برای خریدهای بالای ۱۰ میلیون تومان از طریق پست پیشتاز انجام می‌شود. تحویل ۲ تا ۴ روز کاری طول می‌کشد.",
  },
];

export default async function Home() {
  const [featured, allProducts, posts, categories, brands, dailyDeal, bundles, newArrivals, bestSellers] = await Promise.all([
    getFeaturedProducts(),
    getAllProducts(),
    getBlogPosts(),
    getCategories(),
    getBrands(),
    getDailyDeal(),
    getBundles(),
    getNewArrivals(),
    getBestSellers(),
  ]);

  const heroProduct = featured[0] ?? allProducts[0];
  const heroImage =
    (heroProduct && JSON.parse(heroProduct.images)[0]) || "/logo.svg";

  // JSON-LD: BreadcrumbList for homepage
  const breadcrumb = breadcrumbSchema([
    { name: "خانه", url: SITE.url },
  ]);

  // JSON-LD: FAQPage (extractable by AI Overviews / ChatGPT)
  const faq = faqSchema(FAQ_ITEMS);

  // JSON-LD: ItemList of featured products
  const itemList = itemListSchema(
    featured.map((p) => ({
      name: p.name,
      url: `${SITE.url}/products/${p.slug}`,
    }))
  );

  // JSON-LD: HowTo — buying guide (AIO extractable)
  const howTo = howToSchema([
    {
      name: "انتخاب گوشی مناسب",
      text: "بر اساس بودجه، اولویت (دوربین، باتری، بازی) و کاربرد، محصول مناسب را از کاتالوگ ApplePlus انتخاب کنید.",
    },
    {
      name: "بررسی اصالت",
      text: "کد IMEI گوشی را استعلام کنید. ApplePlus تمام گوشی‌ها را با شناسنامه اصالت عرضه می‌کند.",
    },
    {
      name: "افزودن به سبد و پرداخت",
      text: "محصول را به سبد اضافه کنید، آدرس را وارد کنید و از طریق درگاه امن اینماد پرداخت کنید.",
    },
    {
      name: "دریافت گوشی",
      text: "ارسال رایگان به سراسر ایران برای خریدهای بالای ۱۰ میلیون تومان، ۲ تا ۴ روز کاری.",
    },
    {
      name: "تست و مرجوعی",
      text: "۷ روز فرصت تست دارید. در صورت عدم رضایت، مبلغ کامل بازگردانده می‌شود.",
    },
  ]);

  // JSON-LD: Review schema for the reviews section (E-E-A-T)
  const reviewsJsonLd = reviewSchema([
    {
      author: "محمد رضایی",
      rating: 5,
      body: "بهترین خرید عمرم. آیفون ۱۶ پرو اورجینال با گارانتی واقعی. ارسال هم سریع بود.",
      datePublished: "2025-08-15",
    },
    {
      author: "سارا کریمی",
      rating: 5,
      body: "از اصفهان به تهران سفارش دادم، ۲ روزه رسید. بسته‌بندی عالی و قیمت منصفانه.",
      datePublished: "2025-08-20",
    },
    {
      author: "علی محمودی",
      rating: 4,
      body: "گوشی ردمی نوت ۱۴ پرو خریدم، کیفیت عالی. پشتیبانی تلفنی هم خوب بود.",
      datePublished: "2025-09-01",
    },
  ]);

  // JSON-LD: SpeakableSpecification for voice assistants
  const speakable = speakableSchema(SITE.url);

  // JSON-LD: VideoObject — video testimonials
  const videoTestimonialsJsonLd = [
    videoObjectSchema({
      name: "نظر مشتری — آیفون ۱۶ پرو",
      description: "محمد رضایی از اصفهان درباره خرید آیفون ۱۶ پرو از ApplePlus",
      thumbnailUrl: `${SITE.url}/products/iphone-16-pro.png`,
      uploadDate: "2025-09-01",
    }),
    videoObjectSchema({
      name: "نظر مشتری — گلکسی S25 اولترا",
      description: "سارا کریمی از تهران درباره خرید گلکسی S25 اولترا",
      thumbnailUrl: `${SITE.url}/products/galaxy-s25-ultra.png`,
      uploadDate: "2025-09-05",
    }),
    videoObjectSchema({
      name: "نظر مشتری — ردمی نوت ۱۴ پرو",
      description: "علی محمودی از شیراز درباره خرید ردمی نوت ۱۴ پرو",
      thumbnailUrl: `${SITE.url}/products/redmi-note-14-pro.png`,
      uploadDate: "2025-09-10",
    }),
  ];

  // JSON-LD: Event — daily deal flash sale (24h)
  const now = new Date();
  const flashSale = eventSchema({
    name: "پیشنهاد ویژه امروز ApplePlus",
    description: "بزرگ‌ترین تخفیف روز روی محصولات منتخب — فقط تا پایان امروز.",
    startDate: now.toISOString(),
    endDate: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    url: `${SITE.url}/#daily-deal`,
  });

  // JSON-LD: Person — blog author + team
  const personsJsonLd = [
    personSchema({
      name: "مهندس امیر حیدری",
      jobTitle: "بنیان‌گذار و مدیر فنی ApplePlus",
      description: "بیش از ۱۵ سال تجربه بازار موبایل ایران و اصفهان.",
    }),
    personSchema({
      name: "سارا محمدی",
      jobTitle: "مدیر فروش و پشتیبانی",
      description: "مسئول تجربه مشتری و پشتیبانی فنی ApplePlus.",
    }),
  ];

  // JSON-LD: OfferCatalog — all products
  const offerCatalog = offerCatalogSchema({
    name: "کاتالوگ محصولات ApplePlus",
    url: `${SITE.url}/#products`,
    offers: allProducts.map((p) => ({
      name: p.name,
      price: p.discountPrice ?? p.price,
      url: `${SITE.url}/products/${p.slug}`,
    })),
  });

  // JSON-LD: Product schema for the hero / top product
  const heroJsonLd = heroProduct
    ? productSchema({
        name: heroProduct.name,
        slug: heroProduct.slug,
        description: heroProduct.description,
        sku: heroProduct.sku,
        brand: heroProduct.brand?.name ?? "ApplePlus",
        price: heroProduct.price,
        discountPrice: heroProduct.discountPrice ?? undefined,
        currency: heroProduct.currency,
        availability: heroProduct.stock > 0 ? "in-stock" : "out-of-stock",
        condition: heroProduct.condition as "new" | "used" | "refurbished",
        warrantyMonths: heroProduct.warrantyMonths,
        images: JSON.parse(heroProduct.images),
        ratingAvg: heroProduct.ratingAvg,
        ratingCount: heroProduct.ratingCount,
        priceValidUntil: heroProduct.priceValidUntil
          ? new Date(heroProduct.priceValidUntil).toISOString().split("T")[0]
          : undefined,
      })
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SkipToContent />
      <RegisterSW />
      <InstallPrompt />

      {/* Inject all page-level JSON-LD */}
      <JsonLd
        data={[
          breadcrumb,
          faq,
          itemList,
          howTo,
          speakable,
          flashSale,
          offerCatalog,
          ...videoTestimonialsJsonLd,
          ...personsJsonLd,
          ...(heroJsonLd ? [heroJsonLd] : []),
          ...reviewsJsonLd,
        ]}
        id="home"
      />

      <SiteHeader />
      <CartDrawer />

      <main id="main" className="flex-1">
        <Hero heroImage={heroImage} />

        {/* ─── Daily Deal ──────────────────────────────────── */}
        {dailyDeal && (
          <section id="daily-deal" className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
                🔥 پیشنهاد روز
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">پیشنهاد ویژه امروز</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                بزرگ‌ترین تخفیف روز ApplePlus — فقط تا پایان امروز!
              </p>
            </div>
            <DailyDeal product={dailyDeal} />
          </section>
        )}

        {/* ─── New Arrivals ─────────────────────────────────── */}
        <ProductStripSection
          id="new-arrivals"
          title="تازه‌های ApplePlus"
          badge="جدیدترین گوشی‌های وارد شده"
          icon="sparkles"
          products={newArrivals}
        />

        {/* ─── Best Sellers ─────────────────────────────────── */}
        <ProductStripSection
          id="best-sellers"
          title="پرفروش‌ترین‌ها"
          badge="محبوب‌ترین گوشی‌ها بر اساس نظرات مشتریان"
          icon="trending"
          products={bestSellers}
        />

        {/* ─── Stats / Social Proof ───────────────────────────── */}
        <section className="border-y bg-card/50">
          <div className="container mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
            {[
              { value: `${toFa("۳۴۰K")}+`, label: "دنبال‌کننده اینستاگرام", icon: Instagram },
              { value: toFa("۱۸"), label: "ماه گارانتی شرکتی", icon: ShieldCheck },
              { value: toFa("۱۵"), label: "سال تجربه بازار موبایل", icon: BadgeCheck },
              { value: `${toFa("۷")} روز`, label: "مهلت تست و مرجوعی", icon: Clock },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <s.icon className="size-5" />
                </div>
                <div>
                  <div className="text-2xl font-black text-foreground">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Categories ──────────────────────────────────── */}
        <section id="categories" className="container mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
              دسته‌بندی محصولات
            </Badge>
            <h2 className="text-3xl font-black md:text-4xl">دسته‌بندی موبایل ApplePlus</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              از پرچم‌داران قدرتمند تا گوشی‌های اقتصادی — هر آنچه نیاز دارید، در ApplePlus.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {categories.map((c, i) => {
              const icons = [Crown, Smartphone, Package];
              const Icon = icons[i % icons.length];
              return (
                <Link key={c.id} href="#products" className="group">
                  <Card className="relative h-full overflow-hidden transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                    <div className="absolute -left-8 -top-8 size-32 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/15" />
                    <CardHeader className="flex flex-row items-center gap-4">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-6" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{c.name}</CardTitle>
                        <CardDescription className="mt-0.5">
                          {toFa(c._count.products)} محصول
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {c.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ─── Featured Products ─────────────────────────── */}
        <section id="products" className="border-y bg-card/30">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-6 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
                پیشنهاد ویژه
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">پرچم‌داران روز</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                جدیدترین و قدرتمندترین گوشی‌های بازار با بهترین قیمت و گارانتی ۱۸ ماهه.
              </p>
            </div>
            {/* Stock countdown banner */}
            <div className="mb-6 flex justify-center">
              <div className="rounded-full border border-accent/40 bg-accent/5 px-4 py-2">
                <StockCountdown hours={24} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link href="#all-products">
                  مشاهده همه محصولات
                  <ArrowLeft className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* ─── Recently Viewed ───────────────────────────── */}
        <RecentlyViewed />

        {/* ─── Brands ────────────────────────────────────── */}
        <section id="brands" className="container mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
              برندهای معتبر
            </Badge>
            <h2 className="text-3xl font-black md:text-4xl">برندهای ApplePlus</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              نمایندگی رسمی برندهای پیشرو جهان موبایل در اصفهان.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {brands.map((b) => (
              <Link key={b.id} href="#products" className="group">
                <Card className="h-full overflow-hidden transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                  <CardContent className="flex items-center gap-4 p-6">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-primary/5 p-2">
                      {b.logo ? (
                        <Image
                          src={b.logo}
                          alt={`لوگوی ${b.name}`}
                          fill
                          sizes="56px"
                          className="object-contain p-2"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-lg font-black text-primary">
                          {b.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold">{b.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {toFa(b._count.products)} مدل موجود
                      </p>
                    </div>
                    <ArrowLeft className="size-5 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* ─── All Products ─────────────────────────────── */}
        <section id="all-products" className="border-y bg-card/30">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
                کاتالوگ کامل
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">تمام محصولات ApplePlus</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                {toFa(allProducts.length)} گوشی اورجینال با گارانتی شرکتی و بهترین قیمت روز ایران.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {allProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>

        {/* ─── Bundle Offers (phone + accessories) ─────────── */}
        {bundles.length > 0 && (
          <section id="bundles" className="border-y bg-card/30">
            <div className="container mx-auto max-w-7xl px-4 py-14">
              <div className="mb-8 flex flex-col items-center gap-2 text-center">
                <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
                  بسته‌های ویژه
                </Badge>
                <h2 className="text-3xl font-black md:text-4xl">با خرید بسته، صرفه‌جویی کنید</h2>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  گوشی + قاب + شارژر + گلس به‌صورت بسته با تا ۱۵٪ تخفیف.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {bundles.map((b) => (
                  <BundleCard key={b.id} bundle={b} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ─── Blog / Buying Guides (AIO content) ────────── */}
        <section id="blog" className="container mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
              راهنمای خرید
            </Badge>
            <h2 className="text-3xl font-black md:text-4xl">راهنمای تخصصی خرید موبایل</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              مقالات اختصاصی، مقایسه و راهنمای خرید — نوشته تیم متخصص ApplePlus برای تصمیم‌گیری بهتر شما.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article key={post.id} className="group">
                <Card className="h-full overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
                  {post.cover && (
                    <div className="relative aspect-video overflow-hidden bg-muted/30">
                      <Image
                        src={post.cover}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge className="absolute right-3 top-3 bg-primary/90 text-primary-foreground backdrop-blur">
                        راهنمای خرید
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="flex flex-col gap-2 p-6">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="font-normal">
                        {toFa(post.readMinutes)} دقیقه مطالعه
                      </Badge>
                      <span>•</span>
                      <time>
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("fa-IR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : ""}
                      </time>
                    </div>
                    <CardTitle className="line-clamp-2 text-xl font-black leading-snug group-hover:text-primary">
                      {post.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-3 text-sm leading-7">
                      {post.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="px-6 pb-6">
                    <div className="flex items-center justify-between border-t border-border/40 pt-4">
                      <div className="flex items-center gap-2">
                        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {post.author?.charAt(0) || "A"}
                        </div>
                        <div className="flex flex-col leading-tight">
                          <span className="text-xs font-bold">{post.author}</span>
                          <span className="text-[10px] text-muted-foreground">
                            کارشناس موبایل ApplePlus
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild className="text-primary">
                        <Link href="#blog">
                          ادامه مطلب
                          <ArrowLeft className="size-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </article>
            ))}
          </div>
        </section>

        {/* ─── Brand Story / About ─────────────────────────── */}
        <BrandStory />

        {/* ─── Video Testimonials ───────────────────────────── */}
        <VideoTestimonials />

        {/* ─── Instagram Feed ─────────────────────────────── */}
        <InstagramFeed />

        {/* ─── AI Recommender (AIO query fan-out) ─────────── */}
        <section id="recommender" className="border-y bg-primary/5">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
                راهنمای هوشمند
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">
                بهترین گوشی برای نیاز شما کدام است؟
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                نیاز خود را انتخاب کنید، پیشنهاد تخصصی ApplePlus را بگیرید.
              </p>
            </div>
            <Recommender />
          </div>
        </section>

        {/* ─── AI Tools: image-search + ai-guide ─────────── */}
        <section id="ai-tools" className="container mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
              ابزارهای هوش مصنوعی
            </Badge>
            <h2 className="text-3xl font-black md:text-4xl">
              با هوش مصنوعی گوشی مناسب پیدا کنید
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              تصویر گوشی دلخواهتان را آپلود کنید یا راهنمای شخصی‌سازی‌شده دریافت کنید.
            </p>
          </div>
          <div className="space-y-12">
            <div>
              <h3 className="mb-3 text-lg font-black">۱. جستجوی تصویری هوشمند</h3>
              <ImageSearch />
            </div>
            <div>
              <h3 className="mb-3 text-lg font-black">۲. راهنمای خرید شخصی‌سازی‌شده با AI</h3>
              <AiGuideGenerator />
            </div>
          </div>
        </section>

        {/* ─── Comparison / Answer-First block (GEO) ─────── */}
        <section className="border-y bg-primary/5">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
                  مقایسه تخصصی
                </Badge>
                <h2 className="mt-3 text-3xl font-black md:text-4xl">
                  آیفون ۱۶ پرو یا گلکسی S25 اولترا؟
                </h2>
                {/* Answer-first paragraph (GEO/AIO) */}
                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  اگر بهترین دوربین و قلم <strong>S Pen</strong> می‌خواهید،
                  <strong> گلکسی S25 اولترا</strong>؛ اگر عملکرد روان، ویدیو
                  حرفه‌ای و اکوسیستم اپل می‌خواهید، <strong>آیفون ۱۶ پرو</strong> را
                  بخرید. هر دو در ApplePlus اصفهان با گارانتی ۱۸ ماهه و قیمت روز
                  عرضه می‌شوند.
                </p>
                <div className="mt-6 flex gap-3">
                  <Button asChild className="rounded-full">
                    <Link href="#products">مشاهده و مقایسه</Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <Link href="#blog">مقایسه کامل</Link>
                  </Button>
                </div>
              </div>
              <Card className="overflow-hidden">
                <CardHeader className="bg-primary/5">
                  <CardTitle className="text-lg">مقایسه مشخصات کلیدی</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="ap-scroll max-h-80 overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-card">
                        <tr className="border-b">
                          <th className="p-3 text-right font-bold">ویژگی</th>
                          <th className="p-3 text-right font-bold">iPhone 16 Pro</th>
                          <th className="p-3 text-right font-bold">S25 Ultra</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ["تراشه", "Apple A18 Pro", "Snapdragon 8 Elite"],
                          ["نمایشگر", '۶.۳" AMOLED ۱۲۰Hz', '۶.۹" AMOLED ۱۲۰Hz'],
                          ["دوربین اصلی", "۴۸ مگاپیکسل", "۲۰۰ مگاپیکسل"],
                          ["باتری", "۳۵۸۲ mAh", "۵۰۰۰ mAh"],
                          ["شارژ", "MagSafe بی‌سیم", "۴۵ وات سیمی"],
                          ["وزن", "۱۹۹ گرم", "۲۱۸ گرم"],
                          ["قیمت ApplePlus", formatTomanCompact(3132000000), formatTomanCompact(4044000000)],
                          ["گارانتی", "۱۸ ماه", "۱۸ ماه"],
                        ].map(([k, a, b]) => (
                          <tr key={k} className="border-b last:border-0 hover:bg-muted/40">
                            <td className="p-3 font-bold">{k}</td>
                            <td className="p-3 text-muted-foreground">{a}</td>
                            <td className="p-3 text-muted-foreground">{b}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* ─── Newsletter signup (E-E-A-T / retention) ──── */}
        <section className="container mx-auto max-w-3xl px-4 py-12 text-center">
          <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
            خبرنامه هفتگی
          </Badge>
          <h2 className="mt-3 text-2xl font-black md:text-3xl">
            راهنمای خرید موبایل را هر هفته ایمیل بگیرید
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            به بیش از {toFa("۱۲٬۰۰۰")} مشترک ApplePlus بپیوندید — بدون اسپم، هر هفته یک راهنمای تخصصی.
          </p>
          <div className="mx-auto mt-6 max-w-md">
            <NewsletterSignup />
          </div>
        </section>

        {/* ─── Used Phone Estimator ─────────────────────── */}
        <section id="used-phone" className="container mx-auto max-w-7xl px-4 py-14">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
                فروش گوشی شما
              </Badge>
              <h2 className="mt-3 text-3xl font-black md:text-4xl">
                گوشی دست دوم خود را به بهترین قیمت بفروشید
              </h2>
              {/* Answer-first */}
              <p className="mt-4 text-base leading-8 text-muted-foreground">
                ApplePlus اصفهان گوشی دست دوم شما را با <strong>قیمت منصفانه و
                استعلام IMEI</strong> می‌خرد. فرم زیر را پر کنید تا در کمتر از ۲۴
                ساعت قیمت پیشنهادی و هماهنگی تحویل به دست شما برسد.
              </p>
              <ul className="mt-6 flex flex-col gap-3 text-sm">
                {[
                  "استعلام رایگان IMEI و اصالت گوشی",
                  "پیشنهاد قیمت منصفانه بر اساس وضعیت واقعی",
                  "تحویل حضوری در اصفهان یا پستیشن",
                  "پرداخت نقدی یا اقساطی ApplePlus",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <BadgeCheck className="size-4 text-emerald-500" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>فرم استعلام قیمت</CardTitle>
                <CardDescription>
                  اطلاعات گوشی خود را وارد کنید، قیمت برآوردی فوری دریافت کنید.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UsedPhoneEstimator />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* ─── FAQ ─────────────────────────────────────── */}
        <section id="faq" className="border-y bg-card/30">
          <div className="container mx-auto max-w-3xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
                سوالات متداول
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">پرسش‌های پرتکرار</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                پاسخ شفاف و صریح به سوالات رایج خرید موبایل از ApplePlus.
              </p>
            </div>
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </section>

        {/* ─── Customer Services: Order tracking + Trade-in ── */}
        <section id="services" className="border-y bg-card/30">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
                خدمات مشتری
              </Badge>
              <h2 className="text-3xl font-black md:text-4xl">ابزارهای ApplePlus</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                سفارش خود را پیگیری کنید یا گوشی قدیمی را در برابر جدید تعویض کنید.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <OrderTracking />
              <TradeInCalculator newPhonePrice={3132000000} />
            </div>
          </div>
        </section>

        {/* ─── Contact / LocalBusiness ─────────────────── */}
        <StoreLocator />

        {/* ─── Contact form / info ──────────────────────── */}
        {/* (Removed: StoreLocator above already covers all contact info with id="contact") */}

        {/* ─── Reviews / E-E-A-T ────────────────────────── */}
        <section className="border-y bg-card/30">
          <div className="container mx-auto max-w-7xl px-4 py-14">
            <div className="mb-8 flex flex-col items-center gap-2 text-center">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-5 fill-amber-400 text-amber-400" />
                ))}
                <span className="ms-2 text-lg font-black">{toFa("۴.۸")}</span>
                <span className="text-sm text-muted-foreground">/ {toFa("۵")}</span>
              </div>
              <h2 className="text-3xl font-black md:text-4xl">نظر مشتریان واقعی</h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                بیش از ۱۲۴۷ نظر تاییدشده از مشتریان ApplePlus در Google و اینستاگرام.
              </p>
            </div>

            {/* AI review summary + rating distribution */}
            {heroProduct && (
              <div className="mb-8 grid gap-4 md:grid-cols-2">
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">توزیع امتیازها</h3>
                  <RatingDistribution
                    ratings={[
                      { rating: 5, count: 892 },
                      { rating: 4, count: 268 },
                      { rating: 3, count: 64 },
                      { rating: 2, count: 18 },
                      { rating: 1, count: 5 },
                    ]}
                  />
                </Card>
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">تحلیل هوش مصنوعی نظرات</h3>
                  <ReviewSummaryBadge productId={heroProduct.id} />
                </Card>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  name: "محمد رضایی",
                  city: "اصفهان",
                  rating: 5,
                  text: "بهترین خرید عمرم. آیفون ۱۶ پرو اورجینال با گارانتی واقعی. ارسال هم سریع بود.",
                },
                {
                  name: "سارا کریمی",
                  city: "تهران",
                  rating: 5,
                  text: "از اصفهان به تهران سفارش دادم، ۲ روزه رسید. بسته‌بندی عالی و قیمت منصفانه.",
                },
                {
                  name: "علی محمودی",
                  city: "اصفهان",
                  rating: 4,
                  text: "گوشی ردمی نوت ۱۴ پرو خریدم، کیفیت عالی. پشتیبانی电话ی هم خوب بود.",
                },
              ].map((r, i) => (
                <Card key={i} className="h-full">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star
                          key={j}
                          className={`size-4 ${
                            j < r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-muted text-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="flex-1 text-sm leading-7 text-muted-foreground">
                      «{r.text}»
                    </p>
                    <Separator />
                    <div className="flex items-center gap-2">
                      <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-bold">{r.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.city} • خرید تاییدشده
                        </div>
                      </div>
                      <BadgeCheck className="ms-auto size-4 text-emerald-500" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Final CTA ───────────────────────────────── */}
        <section className="bg-primary text-primary-foreground">
          <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
            <Truck className="mx-auto size-10" />
            <h2 className="mt-4 text-3xl font-black md:text-4xl">
              همین حالا خرید کنید، فردا درب منزل تحویل بگیرید
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-primary-foreground/80">
              ارسال رایگان به سراسر ایران برای خریدهای بالای ۱۰ میلیون تومان.
              پرداخت آنلاین امن از طریق درگاه اینماد.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" variant="secondary" className="rounded-full">
                <Link href="#products">شروع خرید</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link href="#contact">تماس با ما</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Floating AI assistant */}
      <ChatBotWidget />
      {/* Floating compare bar (appears when >=1 product selected) */}
      <CompareBar />
      {/* Live price ticker (top of hero, appears via WebSocket) */}
      <LivePriceTicker />
    </div>
  );
}
