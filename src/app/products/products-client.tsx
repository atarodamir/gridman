"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown, Filter, SlidersHorizontal, X } from "lucide-react";
import { ProductCard, ProductLite } from "@/components/shared/product-card";
import { formatPriceToman } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

type Cat = { id: string; slug: string; title: string; kind: string; order: number; description?: string | null; _count?: { products: number } };
type Stone = { id: string; slug: string; name: string; color: string; color2: string };

const SORTS = [
  { value: "newest", label: "جدیدترین" },
  { value: "popular", label: "پرفروش‌ترین" },
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
];

export function ProductsClient() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Cat[]>([]);
  const [stones, setStones] = useState<Stone[]>([]);
  const [products, setProducts] = useState<ProductLite[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFilters, setMobileFilters] = useState(false);

  const [category, setCategory] = useState<string | null>(searchParams.get("category"));
  const [stone, setStone] = useState<string | null>(searchParams.get("stone"));
  const [property, setProperty] = useState<string | null>(searchParams.get("property"));
  const [sample, setSample] = useState(searchParams.get("sample") === "1");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [maxPrice, setMaxPrice] = useState(25000000);
  const [priceDraft, setPriceDraft] = useState(25000000);

  useEffect(() => {
    (async () => {
      try {
        const [cRes, sRes] = await Promise.all([fetch("/api/categories"), fetch("/api/stones")]);
        const cData = await cRes.json();
        const sData = await sRes.json();
        setCategories(cData.categories ?? []);
        setStones(sData.stones ?? []);
      } catch {
        /* noop */
      }
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (stone) p.set("stone", stone);
    if (property) p.set("property", property);
    if (sample) p.set("sample", "1");
    p.set("sort", sort);
    if (q.trim().length >= 2) p.set("q", q.trim());
    if (maxPrice < 25000000) p.set("max", String(maxPrice));
    p.set("limit", "60");
    try {
      const res = await fetch(`/api/products?${p.toString()}`);
      const data = await res.json();
      setProducts(data.products ?? []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, stone, property, sample, sort, q, maxPrice]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const activeFilters = useMemo(() => {
    const list: { label: string; clear: () => void }[] = [];
    if (category) {
      const c = categories.find((x) => x.slug === category);
      list.push({ label: c?.title ?? category, clear: () => setCategory(null) });
    }
    if (stone) {
      const s = stones.find((x) => x.slug === stone);
      list.push({ label: s?.name ?? stone, clear: () => setStone(null) });
    }
    if (property) list.push({ label: "خاصیت", clear: () => setProperty(null) });
    if (sample) list.push({ label: "نمونه‌کارها", clear: () => setSample(false) });
    if (maxPrice < 25000000) list.push({ label: `تا ${formatPriceToman(maxPrice)}`, clear: () => setMaxPrice(25000000) });
    return list;
  }, [category, stone, property, sample, maxPrice, categories, stones]);

  const selectedCat = categories.find((c) => c.slug === category);
  const title = selectedCat ? selectedCat.title : sample ? "نمونه‌کارهای ساخته‌شده" : "همه محصولات";

  const Filters = (
    <div className="flex flex-col gap-6">
      {/* search */}
      <div>
        <label className="mb-2 block text-xs font-bold text-muted-foreground">جستجو</label>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="نام محصول یا سنگ…"
          className="w-full rounded-2xl border border-input bg-card px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary/50"
        />
      </div>

      {/* categories */}
      <div>
        <label className="mb-2 block text-xs font-bold text-muted-foreground">دسته‌بندی</label>
        <div className="flex max-h-56 flex-col gap-1 overflow-y-auto pl-1">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-right text-[13px] font-semibold transition-colors",
              !category ? "bg-primary text-primary-foreground" : "hover:bg-accent"
            )}
          >
            همه محصولات
          </button>
          {categories
            .filter((c) => c.kind === "category")
            .sort((a, b) => a.order - b.order)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.slug === category ? null : c.slug)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-right text-[13px] font-semibold transition-colors",
                  category === c.slug ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                )}
              >
                {c.title}
                <span className={cn("text-[11px] font-num", category === c.slug ? "text-primary-foreground/70" : "text-muted-foreground")}>
                  {(c._count?.products ?? 0).toLocaleString("fa-IR")}
                </span>
              </button>
            ))}
        </div>
      </div>

      {/* stones */}
      <div>
        <label className="mb-2 block text-xs font-bold text-muted-foreground">نوع سنگ</label>
        <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pl-1">
          <button
            type="button"
            onClick={() => setStone(null)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors",
              !stone ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"
            )}
          >
            همه
          </button>
          {stones.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStone(s.slug === stone ? null : s.slug)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors",
                stone === s.slug ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"
              )}
            >
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
              />
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* price */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-bold text-muted-foreground">حداکثر قیمت</label>
          <span className="text-[12px] font-bold font-num text-primary">{formatPriceToman(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={100000}
          max={25000000}
          step={50000}
          value={priceDraft}
          onChange={(e) => setPriceDraft(Number(e.target.value))}
          onMouseUp={() => setMaxPrice(priceDraft)}
          onTouchEnd={() => setMaxPrice(priceDraft)}
          onKeyUp={() => setMaxPrice(priceDraft)}
          className="w-full accent-[#0e3f37]"
          aria-label="حداکثر قیمت"
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
          <span>۲۵٬۰۰۰٬۰۰۰+</span>
          <span>۱۰۰٬۰۰۰</span>
        </div>
      </div>

      {/* sample toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border px-4 py-3">
        <span className="text-[13px] font-bold">فقط نمونه‌کارها</span>
        <input
          type="checkbox"
          checked={sample}
          onChange={(e) => setSample(e.target.checked)}
          className="h-4 w-4 accent-[#0e3f37]"
        />
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-6">
      {/* header */}
      <div className="relative mb-8 overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-10 text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-2xl font-black text-cream sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-cream/65">
            {selectedCat?.description ?? "سنگ طبیعی اصل، درجه‌بندی‌شده و شناسنامه‌دار؛ انتخاب راحت با فیلترها"}
          </p>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* desktop filters */}
        <aside className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto rounded-3xl border border-border/60 bg-card p-5 stone-shadow lg:block">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-extrabold">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            فیلترها
          </h2>
          {Filters}
        </aside>

        <div className="min-w-0">
          {/* toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFilters(true)}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-bold lg:hidden"
            >
              <Filter className="h-4 w-4" />
              فیلترها
            </button>
            <div className="flex flex-wrap items-center gap-1.5">
              {activeFilters.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={f.clear}
                  className="flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-[12px] font-bold text-primary transition-colors hover:bg-gold/20"
                >
                  {f.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="مرتب‌سازی"
                className="appearance-none rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-[13px] font-bold outline-none transition-colors focus:border-primary/40"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* grid */}
          {loading && products === null ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-3xl border border-border/60 bg-card">
                  <Skeleton className="aspect-square w-full rounded-none" />
                  <div className="flex flex-col gap-2 p-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
            >
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/50 py-20 text-center">
              <span className="text-4xl">💎</span>
              <p className="text-sm font-bold">محصولی با این فیلترها پیدا نشد</p>
              <button
                type="button"
                onClick={() => {
                  setCategory(null);
                  setStone(null);
                  setProperty(null);
                  setSample(false);
                  setQ("");
                  setMaxPrice(25000000);
                }}
                className="mt-1 rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-primary-foreground"
              >
                حذف همه فیلترها
              </button>
            </div>
          )}
        </div>
      </div>

      {/* mobile filters sheet */}
      {mobileFilters && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[70] bg-emerald-deep/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileFilters(false)}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-[2rem] bg-background p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">فیلترها</h2>
              <button type="button" aria-label="بستن" onClick={() => setMobileFilters(false)} className="rounded-full p-2 hover:bg-accent">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ScrollArea className="max-h-[60vh]">{Filters}</ScrollArea>
            <button
              type="button"
              onClick={() => setMobileFilters(false)}
              className="mt-4 w-full rounded-2xl bg-primary py-3.5 text-sm font-extrabold text-primary-foreground"
            >
              مشاهده نتایج
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
