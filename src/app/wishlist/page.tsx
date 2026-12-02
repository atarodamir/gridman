"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart, useWishlist } from "@/lib/stores";
import { ProductLite } from "@/components/shared/product-card";
import { formatPriceToman, cnImages } from "@/lib/format";

export default function WishlistPage() {
  const wishlist = useWishlist();
  const cart = useCart();
  const [products, setProducts] = useState<ProductLite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (!wishlist.ids.length) {
          setProducts([]);
          return;
        }
        const res = await fetch(`/api/products?limit=100`);
        const data = await res.json();
        const all: ProductLite[] = data.products ?? [];
        setProducts(all.filter((p) => wishlist.ids.includes(p.id)));
      } finally {
        setLoading(false);
      }
    })();
     
  }, [wishlist.ids]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-6">
      <div className="relative mb-8 overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-8">
        <h1 className="flex items-center gap-2 text-xl font-black text-cream sm:text-2xl">
          <Heart className="h-6 w-6 text-gold" />
          علاقه‌مندی‌های من
        </h1>
        <p className="mt-1 text-[13px] text-cream/65">سنگ‌هایی که پسندیدی؛ برای بعد نگهشان داشته‌ایم</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-3xl bg-card/60" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-dashed border-border bg-card/60 py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
            <Heart className="h-8 w-8 text-primary" />
          </span>
          <p className="text-base font-extrabold">لیست علاقه‌مندی‌ها خالی است</p>
          <p className="text-[13px] text-muted-foreground">روی قلب محصولات کلیک کن تا اینجا ذخیره شوند</p>
          <Link href="/products" className="rounded-full bg-primary px-6 py-3 text-[13px] font-extrabold text-primary-foreground">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const img = cnImages(p.images)[0];
            return (
              <div key={p.id} className="group flex items-center gap-4 rounded-3xl border border-border/60 bg-card p-4 stone-shadow">
                <Link href={`/products/${p.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">
                  { }
                  <img src={img ?? "/images/cat-tumble.png"} alt={p.title} className="h-full w-full object-cover transition-transform group-hover:scale-108" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${p.slug}`} className="line-clamp-1 text-[13.5px] font-extrabold hover:text-primary">
                    {p.title}
                  </Link>
                  <p className="mt-1 text-[13px] font-num font-black text-primary">{formatPriceToman(p.price)}</p>
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        cart.add({ kind: "product", id: p.id, slug: p.slug, title: p.title, price: p.price, image: img });
                        toast.success("به سبد خرید اضافه شد");
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[11.5px] font-extrabold text-primary-foreground"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      خرید
                    </button>
                    <button
                      type="button"
                      aria-label="حذف از علاقه‌مندی"
                      onClick={() => {
                        wishlist.toggle(p.id);
                        toast.success("از علاقه‌مندی‌ها حذف شد");
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
