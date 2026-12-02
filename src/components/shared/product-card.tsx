"use client";

import Link from "next/link";
import { Heart, Scale, ShoppingBag, Star } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useCart, useCompare, useWishlist } from "@/lib/stores";
import { discountPercent, formatPriceToman } from "@/lib/format";
import { cnImages } from "@/lib/format";
import { BraceletRenderer, parseDesign } from "@/components/shared/bracelet-renderer";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ProductLite = {
  id: string;
  slug: string;
  title: string;
  price: number;
  comparePrice?: number | null;
  images?: string | null;
  designConfig?: string | null;
  sizes?: string | null;
  rating?: number;
  avgRating?: number;
  soldCount?: number;
  isNew?: boolean;
  stone?: { name?: string; color?: string } | null;
  category?: { title?: string } | null;
  stock?: number;
};

export function ProductCard({ product, index = 0 }: { product: ProductLite; index?: number }) {
  const images = cnImages(product.images);
  const design = parseDesign(product.designConfig);
  const isDesignSample = !!design && design.beads.length > 0;
  const image = images[0] ?? "/images/cat-tumble.png";
  const price = product.price;
  const off = discountPercent(price, product.comparePrice ?? null);
  const add = useCart((s) => s.add);
  const wishlist = useWishlist();
  const compare = useCompare();

  const hasSize = product.sizes && cnImages(product.sizes).length > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card stone-shadow hover-lift"
    >
      <Link href={`/products/${product.slug}`} className="relative block overflow-hidden" aria-label={product.title}>
        <div className="relative aspect-square w-full overflow-hidden bg-cream-deep">
          {isDesignSample ? (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#ffffff,transparent_75%)] p-3">
              <BraceletRenderer config={design} width={210} className="h-auto w-full max-w-[210px] transition-transform duration-700 ease-out group-hover:rotate-45" />
            </div>
          ) : (
            <img
              src={image}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {product.isNew && (
            <Badge className="border-0 bg-primary text-primary-foreground shadow">تازه رسیده</Badge>
          )}
          {off && (
            <Badge className="border-0 bg-gold text-gold-foreground shadow">٪{off.toLocaleString("fa-IR")} تخفیف</Badge>
          )}
        </div>
      </Link>

      <div className="absolute left-3 top-3 flex flex-col gap-1.5 opacity-100 transition-all duration-300 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0">
        <button
          type="button"
          aria-label="افزودن به علاقه‌مندی‌ها"
          onClick={(e) => {
            e.preventDefault();
            wishlist.toggle(product.id);
            toast.success(wishlist.has(product.id) ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد", {
              description: product.title,
            });
          }}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full border bg-card/90 shadow-sm backdrop-blur transition-colors hover:bg-accent",
            wishlist.has(product.id) && "text-destructive border-destructive/30"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlist.has(product.id) && "fill-current")} />
        </button>
        <button
          type="button"
          aria-label="افزودن به مقایسه"
          onClick={(e) => {
            e.preventDefault();
            compare.toggle(product.id);
            toast.success(compare.has(product.id) ? "به مقایسه اضافه شد" : "از مقایسه حذف شد", {
              description: product.title,
            });
          }}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full border bg-card/90 shadow-sm backdrop-blur transition-colors hover:bg-accent",
            compare.has(product.id) && "text-primary border-primary/40"
          )}
        >
          <Scale className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="font-num">{(product.avgRating ?? product.rating ?? 4.5).toLocaleString("fa-IR", { maximumFractionDigits: 1 })}</span>
          {product.stone?.name && <span className="mx-1 h-1 w-1 rounded-full bg-border" />}
          {product.stone?.name && <span className="text-foreground/70">{product.stone.name}</span>}
        </div>
        <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-bold leading-6 text-foreground transition-colors hover:text-primary">
          {product.title}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="flex flex-col">
            {product.comparePrice ? (
              <span className="text-xs text-muted-foreground line-through font-num">
                {formatPriceToman(product.comparePrice)}
              </span>
            ) : null}
            <span className="text-sm font-extrabold text-primary font-num">{formatPriceToman(price)}</span>
          </div>
          <button
            type="button"
            aria-label="افزودن به سبد خرید"
            onClick={() => {
              if (hasSize) {
                window.location.href = `/products/${product.slug}`;
                return;
              }
              add({
                kind: "product",
                id: product.id,
                slug: product.slug,
                title: product.title,
                price,
                image,
              });
              toast.success("به سبد خرید اضافه شد", { description: product.title });
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow transition-transform hover:scale-105 active:scale-95"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
