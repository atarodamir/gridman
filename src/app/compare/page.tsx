"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Scale, Trash2, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useCart, useCompare } from "@/lib/stores";
import { ProductLite } from "@/components/shared/product-card";
import { formatPriceToman, cnImages, faNum } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ComparePage() {
  const compare = useCompare();
  const cart = useCart();
  const [products, setProducts] = useState<ProductLite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (!compare.ids.length) {
          setProducts([]);
          return;
        }
        const res = await fetch(`/api/products?limit=100`);
        const data = await res.json();
        const all: ProductLite[] = data.products ?? [];
        setProducts(all.filter((p) => compare.ids.includes(p.id)));
      } finally {
        setLoading(false);
      }
    })();
     
  }, [compare.ids]);

  const rows: { label: string; render: (p: ProductLite) => React.ReactNode }[] = [
    {
      label: "قیمت",
      render: (p) => <span className="font-num font-black text-primary">{formatPriceToman(p.price)}</span>,
    },
    {
      label: "سنگ",
      render: (p) =>
        p.stone?.name ? (
          <span className="flex items-center justify-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: p.stone.color ?? "#888" }} />
            {p.stone.name}
          </span>
        ) : (
          "—"
        ),
    },
    {
      label: "دسته‌بندی",
      render: (p) => p.category?.title ?? "—",
    },
    {
      label: "امتیاز",
      render: (p) => (
        <span className="font-num font-bold">
          {(p.avgRating ?? 4.5).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} ★
        </span>
      ),
    },
    {
      label: "فروش",
      render: (p) => <span className="font-num">{faNum((p.soldCount ?? 0) + 40)}+</span>,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-6">
      <div className="relative mb-8 overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-8">
        <h1 className="flex items-center gap-2 text-xl font-black text-cream sm:text-2xl">
          <Scale className="h-6 w-6 text-gold" />
          مقایسه محصولات
        </h1>
        <p className="mt-1 text-[13px] text-cream/65">حداکثر ۴ محصول را کنار هم بسنج و بهترین را انتخاب کن</p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-3xl bg-card/60" />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-dashed border-border bg-card/60 py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
            <Scale className="h-8 w-8 text-primary" />
          </span>
          <p className="text-base font-extrabold">هنوز محصولی برای مقایسه انتخاب نکرده‌ای</p>
          <p className="text-[13px] text-muted-foreground">روی آیکون ترازو در کارت محصولات کلیک کن</p>
          <Link href="/products" className="rounded-full bg-primary px-6 py-3 text-[13px] font-extrabold text-primary-foreground">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[2rem] border border-border/60 bg-card stone-shadow">
          <table className="w-full min-w-[640px] border-collapse text-center text-[13px]">
            <thead>
              <tr>
                <th className="w-28 border-b border-border/60 bg-cream-deep/50 p-4 text-[12px] font-bold text-muted-foreground">ویژگی</th>
                {products.map((p) => (
                  <th key={p.id} className="border-b border-border/60 p-4">
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative">
                        <Link href={`/products/${p.slug}`} className="block h-24 w-24 overflow-hidden rounded-2xl bg-cream-deep">
                          { }
                          <img src={cnImages(p.images)[0] ?? "/images/cat-tumble.png"} alt={p.title} className="h-full w-full object-cover" />
                        </Link>
                        <button
                          type="button"
                          aria-label="حذف از مقایسه"
                          onClick={() => {
                            compare.toggle(p.id);
                            toast.success("از مقایسه حذف شد");
                          }}
                          className="absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-destructive text-white shadow"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Link href={`/products/${p.slug}`} className="line-clamp-2 text-[12.5px] font-extrabold leading-5 hover:text-primary">
                        {p.title}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="odd:bg-cream-deep/30">
                  <td className="p-3.5 text-[12px] font-bold text-muted-foreground">{row.label}</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-3.5 font-bold">
                      <div className="flex justify-center">{row.render(p)}</div>
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td />
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    <button
                      type="button"
                      onClick={() => {
                        cart.add({ kind: "product", id: p.id, slug: p.slug, title: p.title, price: p.price, image: cnImages(p.images)[0] });
                        toast.success("به سبد اضافه شد");
                      }}
                      className="mx-auto flex w-full items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-[12px] font-extrabold text-primary-foreground"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      افزودن به سبد
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {products.length > 1 && (
        <button
          type="button"
          onClick={() => {
            compare.clear();
            toast.success("مقایسه پاک شد");
          }}
          className="mt-4 flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[13px] font-bold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
          پاک کردن مقایسه
        </button>
      )}
    </div>
  );
}
