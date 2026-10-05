"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, Star, ShoppingBag, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCart } from "@/lib/cart-store";
import { formatTomanCompact, toFa } from "@/lib/format";
import { toast } from "sonner";

// Map string icon names -> components (so server can pass a string prop)
const ICONS: Record<string, React.ElementType> = {
  sparkles: Sparkles,
  trending: TrendingUp,
  star: Star,
};

export interface SimpleProduct {
  id: string;
  name: string;
  slug: string;
  images: string;
  brand?: { name: string } | null;
  price: number;
  discountPrice?: number | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  warrantyMonths: number;
  rank?: number;
  createdAt?: string;
}

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

// Compact horizontal scroll product strip — used for "new arrivals" and "best sellers"
export function ProductStrip({
  products,
  variant = "new",
}: {
  products: SimpleProduct[];
  variant?: "new" | "best";
}) {
  const addItem = useCart((s) => s.addItem);
  const isBest = variant === "best";

  return (
    <div className="ap-scroll flex gap-3 overflow-x-auto pb-2">
      {products.map((p, i) => {
        const img = parseImg(p.images);
        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="w-44 shrink-0"
          >
            <Card className="group relative h-full overflow-hidden border-border/60 transition-all hover:shadow-md">
              {/* Rank badge for best sellers */}
              {isBest && p.rank && (
                <div className="absolute right-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-amber-500 font-black text-white shadow">
                  {toFa(p.rank)}
                </div>
              )}
              {!isBest && (
                <Badge className="absolute right-2 top-2 z-10 bg-emerald-500 text-white">
                  جدید
                </Badge>
              )}
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/40 to-muted/10">
                <Image
                  src={img}
                  alt={p.name}
                  fill
                  sizes="176px"
                  className="object-contain p-3 transition-transform group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col gap-1 p-3">
                {p.brand && (
                  <span className="text-[10px] text-muted-foreground">{p.brand.name}</span>
                )}
                <h4 className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug">
                  {p.name}
                </h4>
                <div className="flex items-center gap-1 text-[10px]">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  <span className="font-bold">{toFa(p.ratingAvg.toFixed(1))}</span>
                  <span className="text-muted-foreground">({toFa(p.ratingCount)})</span>
                </div>
                <div className="mt-1 flex items-end justify-between">
                  <span className="text-sm font-black text-primary">
                    {formatTomanCompact(p.discountPrice ?? p.price)}
                  </span>
                  <Button
                    size="icon"
                    className="size-7 rounded-full bg-primary text-primary-foreground"
                    aria-label="افزودن به سبد"
                    onClick={(e) => {
                      e.preventDefault();
                      addItem({
                        id: p.id,
                        slug: p.slug,
                        name: p.name,
                        price: p.discountPrice ?? p.price,
                        image: img,
                      });
                      toast.success("به سبد اضافه شد", { description: p.name });
                    }}
                  >
                    <ShoppingBag className="size-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

// Section wrapper for new arrivals / best sellers
export function ProductStripSection({
  id,
  title,
  badge,
  icon,
  products,
}: {
  id: string;
  title: string;
  badge: string;
  icon: string; // "sparkles" | "trending" | "star"
  products: SimpleProduct[];
}) {
  if (products.length === 0) return null;
  const Icon = ICONS[icon] ?? Sparkles;
  return (
    <section id={id} className="border-y bg-card/30">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <div>
              <h2 className="text-xl font-black md:text-2xl">{title}</h2>
              <p className="text-xs text-muted-foreground">{badge}</p>
            </div>
          </div>
        </div>
        <ProductStrip products={products} variant={id === "best-sellers" ? "best" : "new"} />
      </div>
    </section>
  );
}

// Rating distribution bars (in reviews section)
export function RatingDistribution({ ratings }: { ratings: { rating: number; count: number }[] }) {
  const total = ratings.reduce((sum, r) => sum + r.count, 0) || 1;
  const dist = [5, 4, 3, 2, 1].map((star) => {
    const found = ratings.find((r) => r.rating === star);
    return { star, count: found?.count ?? 0 };
  });

  return (
    <div className="space-y-1.5">
      {dist.map((d) => {
        const pct = Math.round((d.count / total) * 100);
        return (
          <div key={d.star} className="flex items-center gap-2 text-xs">
            <span className="flex w-8 items-center gap-0.5">
              {toFa(d.star)}
              <Star className="size-3 fill-amber-400 text-amber-400" />
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-12 text-left text-muted-foreground">{toFa(d.count)}</span>
          </div>
        );
      })}
    </div>
  );
}

// AI review summary badge (fetches /api/review-summary?productId=X on demand)
export function ReviewSummaryBadge({ productId }: { productId: string }) {
  const [data, setData] = React.useState<{
    summary: string;
    pros: string[];
    cons: string[];
  } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  const load = async () => {
    if (data) {
      setOpen((o) => !o);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/review-summary?productId=${productId}`);
      if (!res.ok) throw new Error();
      const d = await res.json();
      setData(d);
      setOpen(true);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button
        size="sm"
        variant="outline"
        onClick={load}
        disabled={loading}
        className="gap-1.5"
      >
        <Sparkles className="size-3.5 text-primary" />
        {loading ? "در حال تحلیل..." : "خلاصه هوش مصنوعی نظرات"}
      </Button>
      {open && data && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"
        >
          <p className="mb-3 leading-7 text-muted-foreground">{data.summary}</p>
          {data.pros.length > 0 && (
            <div className="mb-2">
              <div className="mb-1 flex items-center gap-1 text-xs font-bold text-emerald-600">
                <TrendingUp className="size-3.5" /> نقاط قوت
              </div>
              <ul className="space-y-0.5 text-xs text-muted-foreground">
                {data.pros.map((p, i) => (
                  <li key={i} className="flex gap-1.5">
                    <span className="text-emerald-500">✓</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.cons.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-bold text-rose-600">نقاط ضعف</div>
              <ul className="space-y-0.5 text-xs text-muted-foreground">
                {data.cons.map((c, i) => (
                  <li key={i} className="flex gap-1.5">
                    <span className="text-rose-500">✗</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
