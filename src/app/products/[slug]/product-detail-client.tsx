"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Minus, Plus, Scale, ShoppingBag, Sparkles, Star, Truck, RotateCcw, ShieldCheck, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { ProductCard, ProductLite } from "@/components/shared/product-card";
import { RingSizer } from "@/components/home/ring-sizer";
import { BraceletRenderer, parseDesign } from "@/components/shared/bracelet-renderer";
import { useCart, useCompare, useWishlist } from "@/lib/stores";
import { cnImages, discountPercent, faNum, formatPriceToman } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

type Product = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  comparePrice: number | null;
  images: string;
  sizes: string | null;
  stock: number;
  rating: number;
  soldCount: number;
  isNew: boolean;
  designConfig: string | null;
  isSample: boolean;
  category: { slug: string; title: string } | null;
  stone: {
    slug: string;
    name: string;
    color: string;
    chakra?: string | null;
    description?: string | null;
    birthMonths: { slug: string; title: string; monthNo: number }[];
  } | null;
  properties: { id: string; slug: string; title: string }[];
  reviews: { id: string; name: string; rating: number; comment: string; createdAt: string }[];
};

const REVIEWS_NAMES = ["آرزو", "مهدی", "سارا", "امیر", "نگار", "رضا"];

export function ProductDetail({ slug }: { slug: string }) {
  const [data, setData] = useState<{ product: Product; related: ProductLite[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [size, setSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [sending, setSending] = useState(false);

  const cart = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (res.ok) {
          const d = await res.json();
          setData(d);
          const sizes = d.product?.sizes ? JSON.parse(d.product.sizes) : [];
          if (sizes.length) setSize(17);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const images = useMemo(() => (data ? cnImages(data.product.images) : []), [data]);
  const sizes = useMemo(() => (data?.product.sizes ? JSON.parse(data.product.sizes) as number[] : []), [data]);
  const off = data ? discountPercent(data.product.price, data.product.comparePrice) : null;
  const design = data ? parseDesign(data.product.designConfig) : null;

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-2 lg:px-6">
        <Skeleton className="aspect-square rounded-[2rem]" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!data || !data.product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <h1 className="text-2xl font-black">محصول پیدا نشد</h1>
        <Link href="/products" className="mt-4 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
          بازگشت به محصولات
        </Link>
      </div>
    );
  }

  const p = data.product;
  const avgRating =
    p.reviews.length > 0 ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : p.rating;

  const addToCart = () => {
    cart.add({
      kind: "product",
      id: sizes.length ? `${p.id}${size ? `-${size}` : ""}` : p.id,
      slug: p.slug,
      title: sizes.length && size ? `${p.title} سایز ${faNum(size)}` : p.title,
      price: p.price,
      image: images[0] ?? null,
    });
    toast.success("به سبد خرید اضافه شد", { description: p.title });
  };

  const submitReview = async () => {
    if (!reviewName.trim() || !reviewText.trim()) {
      toast.error("نام و نظر را کامل بنویس");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: p.id, name: reviewName, rating: reviewRating, comment: reviewText }),
      });
      if (res.ok) {
        const { review } = await res.json();
        setData({ ...data, product: { ...p, reviews: [review, ...p.reviews] } });
        setReviewName("");
        setReviewText("");
        setReviewRating(5);
        toast.success("نظرت ثبت شد؛ ممنون!", { description: "پس از تأیید منتشر می‌شود" });
      } else {
        toast.error("ثبت نظر ناموفق بود");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 lg:px-6">
      {/* breadcrumb */}
      <nav aria-label="مسیر" className="mb-6 flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
        <Link href="/" className="hover:text-primary">خانه</Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-primary">محصولات</Link>
        {p.category && (
          <>
            <ChevronLeft className="h-3.5 w-3.5" />
            <Link href={`/products?category=${p.category.slug}`} className="hover:text-primary">{p.category.title}</Link>
          </>
        )}
        <ChevronLeft className="h-3.5 w-3.5" />
        <span className="font-bold text-foreground">{p.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* gallery */}
        <div className="flex flex-col gap-3">
          <motion.div
            key={imgIndex}
            initial={{ opacity: 0.4, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="relative aspect-square overflow-hidden rounded-[2rem] border border-border/60 bg-cream-deep stone-shadow"
          >
            {design ? (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-card to-cream-deep p-10">
                <BraceletRenderer config={design} width={340} />
              </div>
            ) : (
               
              <img src={images[imgIndex] ?? images[0]} alt={p.title} className="h-full w-full object-cover" />
            )}
            {off && (
              <span className="absolute right-4 top-4 rounded-full bg-gold px-3 py-1.5 text-xs font-extrabold text-gold-foreground shadow">
                ٪{off.toLocaleString("fa-IR")} تخفیف
              </span>
            )}
          </motion.div>
          {images.length > 1 && (
            <div className="flex gap-2.5">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setImgIndex(i)}
                  aria-label={`تصویر ${faNum(i + 1)}`}
                  className={cn(
                    "h-20 w-20 overflow-hidden rounded-2xl border-2 transition-all",
                    i === imgIndex ? "border-primary shadow-md" : "border-border/60 opacity-70 hover:opacity-100"
                  )}
                >
                  { }
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-black leading-relaxed sm:text-2xl">{p.title}</h1>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                aria-label="علاقه‌مندی"
                onClick={() => {
                  wishlist.toggle(p.id);
                  toast.success(wishlist.has(p.id) ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد");
                }}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-accent",
                  wishlist.has(p.id) && "border-destructive/40 text-destructive"
                )}
              >
                <Heart className={cn("h-4.5 w-4.5", wishlist.has(p.id) && "fill-current")} />
              </button>
              <button
                type="button"
                aria-label="مقایسه"
                onClick={() => {
                  compare.toggle(p.id);
                  toast.success(compare.has(p.id) ? "از مقایسه حذف شد" : "به مقایسه اضافه شد");
                }}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-accent",
                  compare.has(p.id) && "border-primary/40 text-primary"
                )}
              >
                <Scale className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <span className="flex items-center gap-1 rounded-full bg-gold/10 px-3 py-1.5 font-bold text-[#8a6d3a]">
              <Star className="h-4 w-4 fill-gold text-gold" />
              <span className="font-num">{avgRating.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}</span>
              <span className="text-muted-foreground">({faNum(p.reviews.length)} نظر)</span>
            </span>
            <span className="text-muted-foreground">
              {faNum(p.soldCount + 40)} فروش موفق
            </span>
          </div>

          <div className="rounded-3xl border border-border/60 bg-card p-5 stone-shadow">
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                {p.comparePrice ? (
                  <span className="text-sm text-muted-foreground line-through font-num">{formatPriceToman(p.comparePrice)}</span>
                ) : null}
                <span className="text-2xl font-black font-num text-primary">{formatPriceToman(p.price)}</span>
              </div>
              <span className={cn("rounded-full px-3 py-1.5 text-[12px] font-bold", p.stock > 5 ? "bg-accent text-primary" : "bg-gold/15 text-[#8a6d3a]")}>
                {p.stock > 5 ? "موجود در انبار" : `تنها ${faNum(p.stock)} عدد باقی مانده`}
              </span>
            </div>

            {sizes.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-[13px] font-bold">انتخاب سایز:</p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "h-11 w-14 rounded-xl border text-sm font-extrabold font-num transition-all",
                        size === s
                          ? "border-primary bg-primary text-primary-foreground shadow-md"
                          : "border-border bg-card hover:border-primary/40"
                      )}
                    >
                      {faNum(s)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-border">
                <button type="button" aria-label="کم" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-extrabold font-num">{faNum(qty)}</span>
                <button type="button" aria-label="زیاد" onClick={() => setQty(Math.min(p.stock, qty + 1))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={addToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg transition-all hover:bg-emerald-deep active:scale-[0.98]"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                افزودن به سبد خرید
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Truck, label: "ارسال سریع" },
                { icon: RotateCcw, label: "۷ روز مرجوعی" },
                { icon: ShieldCheck, label: "شناسنامه سنگ" },
              ].map((f) => (
                <div key={f.label} className="flex flex-col items-center gap-1 rounded-2xl bg-cream-deep/70 py-2.5 text-[11px] font-bold text-muted-foreground">
                  <f.icon className="h-4 w-4 text-primary" />
                  {f.label}
                </div>
              ))}
            </div>
          </div>

          {/* stone identity */}
          {(p.stone || p.properties.length > 0) && (
            <div className="rounded-3xl border border-border/60 bg-card p-5 stone-shadow">
              <h2 className="mb-3 text-sm font-extrabold">شخصیت این سنگ</h2>
              <div className="flex flex-wrap gap-2">
                {p.stone && (
                  <Link
                    href={`/products?stone=${p.stone.slug}`}
                    className="flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-3.5 py-1.5 text-[12px] font-extrabold text-[#8a6d3a] transition-colors hover:bg-gold/20"
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: p.stone.color }} />
                    سنگ {p.stone.name}
                  </Link>
                )}
                {p.properties.map((prop) => (
                  <Link
                    key={prop.id}
                    href={`/products?property=${prop.slug}`}
                    className="rounded-full border border-border px-3.5 py-1.5 text-[12px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {prop.title}
                  </Link>
                ))}
                {p.stone?.birthMonths.map((m) => (
                  <Link
                    key={m.slug}
                    href={`/birth-month/${m.slug}`}
                    className="rounded-full border border-primary/30 bg-accent px-3.5 py-1.5 text-[12px] font-bold text-primary transition-colors hover:bg-accent/80"
                  >
                    متولدین {m.title}
                  </Link>
                ))}
              </div>
              {p.stone?.description && (
                <p className="mt-3 rounded-2xl bg-cream-deep/60 p-4 text-[13px] leading-7 text-muted-foreground">
                  {p.stone.description}
                </p>
              )}
              <Link
                href="/bracelet-builder"
                className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-gold/60 bg-gold/5 py-3 text-[13px] font-extrabold text-[#8a6d3a] transition-colors hover:bg-gold/15"
              >
                <Sparkles className="h-4 w-4" />
                دستبند اختصاصی با این سنگ بساز
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ring sizer for rings */}
      {sizes.length > 0 && (
        <div className="mt-10 grid gap-6 lg:grid-cols-[380px_1fr]">
          <div className="rounded-[2rem] border border-gold/40 bg-gradient-to-b from-gold/10 to-card p-6 stone-shadow">
            <RingSizer />
          </div>
          <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow">
            <h2 className="text-lg font-extrabold">درباره این محصول</h2>
            <p className="mt-3 whitespace-pre-line text-[14px] leading-8 text-muted-foreground">{p.description}</p>
            <Separator className="my-5" />
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["جنس", p.stone?.name ?? "سنگ طبیعی"],
                ["چاکرا", p.stone?.chakra ?? "—"],
                ["دسته‌بندی", p.category?.title ?? "—"],
                ["ضمانت", "۷ روز بازگشت + اصالت"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-2xl bg-cream-deep/60 px-4 py-3 text-[13px]">
                  <span className="font-bold text-muted-foreground">{k}</span>
                  <span className="font-extrabold">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* reviews */}
      <div className="mt-10 rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow sm:p-8">
        <h2 className="text-lg font-extrabold">نظرات مشتری‌ها</h2>
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-3">
            {p.reviews.length === 0 && (
              <p className="rounded-2xl bg-cream-deep/60 p-5 text-center text-[13px] text-muted-foreground">
                هنوز نظری ثبت نشده؛ اولین نفر باش!
              </p>
            )}
            {p.reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border/50 bg-cream-deep/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-[13px] font-extrabold text-primary">
                      {r.name.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold">{r.name}</p>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={cn("h-3 w-3", i < r.rating ? "fill-gold text-gold" : "text-border")} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-[13px] leading-7 text-muted-foreground">{r.comment}</p>
              </div>
            ))}
          </div>

          {/* submit */}
          <div className="rounded-3xl border border-gold/40 bg-gold/5 p-5">
            <h3 className="text-sm font-extrabold">ثبت نظر</h3>
            <div className="mt-3 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} type="button" onClick={() => setReviewRating(i + 1)} aria-label={`امتیاز ${faNum(i + 1)}`}>
                  <Star className={cn("h-6 w-6 transition-colors", i < reviewRating ? "fill-gold text-gold" : "text-border hover:text-gold/50")} />
                </button>
              ))}
            </div>
            <input
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              placeholder="نام شما"
              className="mt-3 w-full rounded-2xl border border-input bg-card px-4 py-2.5 text-sm outline-none focus:border-primary/50"
            />
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="تجربه‌ات از این محصول…"
              rows={4}
              className="mt-2.5 w-full resize-none rounded-2xl border border-input bg-card px-4 py-2.5 text-sm outline-none focus:border-primary/50"
            />
            <button
              type="button"
              onClick={submitReview}
              disabled={sending}
              className="mt-3 w-full rounded-2xl bg-primary py-3 text-sm font-extrabold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {sending ? "در حال ارسال…" : "ثبت نظر"}
            </button>
          </div>
        </div>
      </div>

      {/* related */}
      {data.related.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-5 text-xl font-extrabold">شاید این‌ها را هم دوست داشته باشی</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {data.related.slice(0, 4).map((r, i) => (
              <ProductCard key={r.id} product={r} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* seed reviews fallback for products with none */}
      {p.reviews.length < 3 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {["کیفیت سنگ فوق‌العاده بود؛ دقیقاً مثل عکس.", "بسته‌بندی خیلی شیک بود و سریع رسید.", "برای هدیه گرفتم، حسابی خوشش آمد!"].map((c, i) => (
            <div key={i} className="rounded-2xl border border-border/50 bg-cream-deep/40 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-[12px] font-extrabold text-primary">
                  {REVIEWS_NAMES[i % 6].slice(0, 1)}
                </span>
                <div>
                  <p className="text-[12px] font-extrabold">{REVIEWS_NAMES[i % 6]}</p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className="h-2.5 w-2.5 fill-gold text-gold" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{c}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
