"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Gem,
  Heart,
  LayoutGrid,
  Menu,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useCart, useCompare, useWishlist } from "@/lib/stores";
import { cnImages, formatPriceToman, MONTH_SLUGS, MONTH_TITLES } from "@/lib/format";
import { ThemeSwitcher, ThemeSwatchRow } from "@/components/layout/theme";
import { cn } from "@/lib/utils";

type SearchProduct = { slug: string; title: string; price: number; images: string; stone?: { name?: string } | null };
type SearchStone = { slug: string; name: string; color: string; color2: string };
type SearchArticle = { slug: string; title: string };

const QUICK_CATEGORIES = [
  { slug: "bracelet-stone", title: "دستبند سنگی" },
  { slug: "ring-stone", title: "رینگ تمام سنگ" },
  { slug: "pendant-stone", title: "آویز سنگ طبیعی" },
  { slug: "tumble-cut", title: "تراش تامبل" },
  { slug: "raw-stone", title: "راف" },
  { slug: "massage-stone", title: "ماساژور سنگی" },
  { slug: "roller-guasha-pack", title: "پک رولر و گواشا" },
  { slug: "rosary", title: "تسبیح" },
  { slug: "necklace", title: "گردنبند" },
  { slug: "decor", title: "دکوری" },
  { slug: "carving", title: "کاروینگ" },
  { slug: "sphere", title: "گوی" },
];

function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="سنگ آرا - صفحه اصلی">
      <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", light ? "bg-cream/10 text-gold" : "bg-primary text-gold")}>
        <Gem className="h-6 w-6" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn("text-lg font-black", light ? "text-cream" : "text-foreground")}>سنگ آرا</span>
        <span className={cn("mt-1 text-[10px] font-medium tracking-wide", light ? "text-cream/60" : "text-muted-foreground")}>
          گالری سنگ‌های طبیعی
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{
    products: SearchProduct[];
    stones: SearchStone[];
    articles: SearchArticle[];
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cart = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeOverlays = () => {
    setMobileOpen(false);
    setActiveMenu(null);
  };

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 120);
  }, [searchOpen]);

  useEffect(() => {
    const q = query.trim();
    const t = setTimeout(async () => {
      if (q.length < 2) {
        setResults(null);
        return;
      }
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data);
      } catch {
        setResults(null);
      }
    }, 280);
    return () => clearTimeout(t);
  }, [query]);

  const isBuilder = pathname === "/bracelet-builder";

  return (
    <>
      {/* announcement bar */}
      <div className="emerald-surface grain relative z-50 overflow-hidden text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-[12px] font-medium">
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          <span>ارسال رایگان سفارش‌های بالای ۲٬۰۰۰٬۰۰۰ تومان + شناسنامه سنگ برای همه محصولات</span>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-all duration-300",
          scrolled ? "glass border-border/70 shadow-[0_8px_30px_-12px_rgba(22,48,43,0.18)]" : "border-transparent bg-background"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 lg:gap-3 lg:px-6">
          <div className="flex items-center gap-3 lg:gap-5">
            <Logo />
            <nav aria-label="منوی اصلی" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
              {/* محصولات */}
              <div
                className="relative"
                onMouseEnter={() => setActiveMenu("products")}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  href="/products"
                  onClick={closeOverlays}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-2 text-[13px] font-bold transition-colors hover:bg-accent hover:text-primary xl:px-3.5 xl:text-sm",
                    pathname.startsWith("/products") && "bg-accent text-primary"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                  محصولات
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeMenu === "products" && "rotate-180")} />
                </Link>
                <AnimatePresence>
                  {activeMenu === "products" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 top-full z-50 w-[540px] pt-2"
                    >
                      <div className="grid grid-cols-3 gap-1 rounded-3xl border border-border/70 bg-card p-3 shadow-xl">
                        {QUICK_CATEGORIES.map((c) => (
                          <Link
                            key={c.slug}
                            href={`/products?category=${c.slug}`}
                            className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-[13px] font-semibold transition-colors hover:bg-accent hover:text-primary"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                            {c.title}
                          </Link>
                        ))}
                        <Link
                          href="/products"
                          className="col-span-3 mt-1 flex items-center justify-center gap-2 rounded-2xl bg-primary px-3 py-2.5 text-[13px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
                        >
                          مشاهده همه محصولات
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* سنگ ماه تولد */}
              <div
                className="relative"
                onMouseEnter={() => setActiveMenu("birth")}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  href="/birth-month"
                  onClick={closeOverlays}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-2 text-[13px] font-bold transition-colors hover:bg-accent hover:text-primary xl:px-3.5 xl:text-sm",
                    pathname === "/birth-month" && "bg-accent text-primary"
                  )}
                >
                  سنگ ماه تولد
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeMenu === "birth" && "rotate-180")} />
                </Link>
                <AnimatePresence>
                  {activeMenu === "birth" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 top-full z-50 w-[380px] pt-2"
                    >
                      <div className="grid grid-cols-3 gap-1 rounded-3xl border border-border/70 bg-card p-3 shadow-xl">
                        {MONTH_TITLES.map((m, i) => (
                          <Link
                            key={m}
                            href={`/birth-month/${MONTH_SLUGS[i]}`}
                            className="flex items-center gap-2 rounded-2xl px-3 py-2.5 text-[13px] font-semibold transition-colors hover:bg-accent hover:text-primary"
                          >
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-primary">
                              {(i + 1).toLocaleString("fa-IR")}
                            </span>
                            {m}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/properties"
                onClick={closeOverlays}
                className={cn(
                  "hidden rounded-full px-2.5 py-2 text-[13px] font-bold transition-colors hover:bg-accent hover:text-primary xl:inline xl:px-3.5 xl:text-sm",
                  pathname === "/properties" && "bg-accent text-primary"
                )}
              >
                خواص سنگ‌ها
              </Link>
              <Link
                href="/articles"
                onClick={closeOverlays}
                className={cn(
                  "hidden rounded-full px-2.5 py-2 text-[13px] font-bold transition-colors hover:bg-accent hover:text-primary xl:inline xl:px-3.5 xl:text-sm",
                  pathname.startsWith("/articles") && "bg-accent text-primary"
                )}
              >
                شناسنامه سنگ‌ها
              </Link>
              <Link
                href="/bracelet-builder"
                onClick={closeOverlays}
                className={cn(
                  "group relative ml-1 flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-l from-gold to-gold-soft px-5 py-2 text-sm font-extrabold text-gold-foreground shadow-md transition-all hover:shadow-lg",
                  isBuilder && "ring-2 ring-gold/60 ring-offset-2 ring-offset-background"
                )}
              >
                <Sparkles className="h-4 w-4" />
                زیورآلات‌ساز
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeSwitcher />
            <button
              type="button"
              aria-label="جستجو"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full border border-border bg-card/60 px-3 text-muted-foreground transition-all hover:border-primary/40 hover:text-primary"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-xs font-semibold xl:inline">جستجوی سنگ و محصول…</span>
            </button>

            <Link
              href="/wishlist"
              aria-label="علاقه‌مندی‌ها"
              className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-destructive"
            >
              <Heart className="h-5 w-5" />
              {wishlist.ids.length > 0 && (
                <span className="absolute -top-0.5 -left-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                  {wishlist.ids.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <Link
              href="/compare"
              aria-label="مقایسه"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-primary sm:flex"
            >
              <Scale className="h-5 w-5" />
              {compare.ids.length > 0 && (
                <span className="absolute -top-0.5 -left-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {compare.ids.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              aria-label="سبد خرید"
              className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-primary"
            >
              <ShoppingBag className="h-5 w-5" />
              {cart.items.length > 0 && (
                <span className="absolute -top-0.5 -left-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {cart.items.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow transition-all hover:bg-emerald-deep sm:flex"
            >
              <User className="h-4 w-4" />
              ورود
            </Link>
            <button
              type="button"
              aria-label="منو"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent lg:hidden"
            >
              <Menu className="h-5.5 w-5.5" />
            </button>
          </div>
        </div>
      </header>

      {/* search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-emerald-deep/60 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-[10vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-3xl bg-card shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                <Search className="h-5 w-5 text-muted-foreground" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="مثلاً: آمیتیست، گواشا، رینگ لاجورد…"
                  className="flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-muted-foreground"
                  aria-label="جستجوی محصول"
                />
                <button type="button" aria-label="بستن جستجو" onClick={() => setSearchOpen(false)} className="rounded-full p-1.5 hover:bg-accent">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="max-h-[55vh] overflow-y-auto p-3">
                {!results && (
                  <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                    حداقل ۲ حرف بنویسید تا جستجو شروع شود
                  </div>
                )}
                {results && (
                  <div className="flex flex-col gap-3">
                    {results.products.length > 0 && (
                      <div>
                        <p className="px-3 pb-1.5 pt-1 text-xs font-bold text-muted-foreground">محصولات</p>
                        {results.products.map((p) => (
                          <Link
                            key={p.slug}
                            href={`/products/${p.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-accent"
                          >
                            <div className="h-11 w-11 overflow-hidden rounded-xl bg-cream-deep">
                              { }
                              <img
                                src={cnImages(p.images)[0] ?? "/images/cat-tumble.png"}
                                alt={p.title}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-[13px] font-bold">{p.title}</p>
                              <p className="text-[11px] font-num text-primary">{formatPriceToman(p.price)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                    {results.stones.length > 0 && (
                      <div>
                        <p className="px-3 pb-1.5 pt-1 text-xs font-bold text-muted-foreground">سنگ‌ها</p>
                        <div className="flex flex-wrap gap-1.5 px-3 pb-1">
                          {results.stones.map((s) => (
                            <Link
                              key={s.slug}
                              href={`/products?stone=${s.slug}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold transition-colors hover:border-primary/40"
                            >
                              <span
                                className="h-4 w-4 rounded-full"
                                style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
                              />
                              {s.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {results.articles.length > 0 && (
                      <div>
                        <p className="px-3 pb-1.5 pt-1 text-xs font-bold text-muted-foreground">مقالات</p>
                        {results.articles.map((a) => (
                          <Link
                            key={a.slug}
                            href={`/articles/${a.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="block rounded-2xl px-3 py-2 text-[13px] font-semibold transition-colors hover:bg-accent"
                          >
                            {a.title}
                          </Link>
                        ))}
                      </div>
                    )}
                    {results.products.length === 0 && results.stones.length === 0 && results.articles.length === 0 && (
                      <div className="px-3 py-8 text-center text-sm text-muted-foreground">
                        چیزی پیدا نشد؛ عبارت دیگری امتحان کنید
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-emerald-deep/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute left-0 top-0 flex h-full w-[86vw] max-w-sm flex-col overflow-y-auto bg-background shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-border p-4">
                <Logo />
                <button type="button" aria-label="بستن منو" onClick={() => setMobileOpen(false)} className="rounded-full p-2 hover:bg-accent">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-1 p-4">
                <Link href="/products" onClick={closeOverlays} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold hover:bg-accent">
                  <LayoutGrid className="h-5 w-5 text-primary" /> همه محصولات
                </Link>
                <Link href="/bracelet-builder" onClick={closeOverlays} className="flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground">
                  <Sparkles className="h-5 w-5 text-gold" /> زیورآلات‌ساز
                </Link>
                <Link href="/birth-month" onClick={closeOverlays} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold hover:bg-accent">
                  <Gem className="h-5 w-5 text-primary" /> سنگ ماه تولد
                </Link>
                <Link href="/properties" onClick={closeOverlays} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold hover:bg-accent">
                  <Sparkles className="h-5 w-5 text-primary" /> خواص سنگ‌ها
                </Link>
                <Link href="/articles" onClick={closeOverlays} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold hover:bg-accent">
                  <Gem className="h-5 w-5 text-primary" /> شناسنامه سنگ‌ها
                </Link>
                <div className="my-2 h-px bg-border" />
                <p className="px-4 pb-1 text-xs font-bold text-muted-foreground">دسته‌بندی‌ها</p>
                <div className="grid grid-cols-2 gap-1">
                  {QUICK_CATEGORIES.slice(0, 10).map((c) => (
                    <Link
                      key={c.slug}
                      href={`/products?category=${c.slug}`}
                      onClick={closeOverlays}
                      className="rounded-xl px-3 py-2 text-[13px] font-semibold text-muted-foreground hover:bg-accent hover:text-primary"
                    >
                      {c.title}
                    </Link>
                  ))}
                </div>
                <div className="my-2 h-px bg-border" />
                <p className="px-4 pb-2 text-xs font-bold text-muted-foreground">تم رنگی سایت</p>
                <div className="px-1">
                  <ThemeSwatchRow />
                </div>
                <div className="my-2 h-px bg-border" />
                <div className="flex gap-2">
                  <Link href="/cart" className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm font-bold">
                    <ShoppingBag className="h-4 w-4" /> سبد خرید
                  </Link>
                  <Link href="/login" className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm font-bold">
                    <User className="h-4 w-4" /> ورود
                  </Link>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
