"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star, ShieldCheck, Check } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCart } from "@/lib/cart-store";
import { formatToman, formatTomanCompact, discountPercent, toFa } from "@/lib/format";
import { toast } from "sonner";
import { CompareToggle, type CompareProduct } from "@/components/compare-tool";
import { WishlistToggle } from "@/components/wishlist-toggle";
import { QuickViewButton } from "@/components/quick-view";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  discountPrice?: number;
  currency: string;
  condition: string;
  warrantyMonths: number;
  images: string;
  brand?: { name: string } | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  priceValidUntil?: string | null;
}

function parseImages(images: string): string[] {
  try {
    const arr = JSON.parse(images);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function ProductCardBase({ product }: { product: ProductCardData }) {
  const addItem = useCart((s) => s.addItem);
  const images = parseImages(product.images);
  const img = images[0] || "/logo.svg";
  const discount = discountPercent(product.price, product.discountPrice);
  const warrantyText = `گارانتی ${toFa(product.warrantyMonths)} ماهه`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <Card className="group relative h-full overflow-hidden border-border/60 bg-card transition-all hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30">
        <Link href="#products" className="block">
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/40 to-muted/10">
            <Image
              src={img}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
              priority={false}
            />
            <div className="absolute left-3 top-3 z-10 opacity-0 transition-opacity group-hover:opacity-100">
              <WishlistToggle
                product={{
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.discountPrice ?? product.price,
                  image: img,
                }}
              />
            </div>
            <QuickViewButton product={product} />
            {discount && (
              <Badge className="absolute right-3 top-3 bg-accent text-accent-foreground shadow-md">
                {toFa(discount)}٪ تخفیف
              </Badge>
            )}
            {product.stock <= 5 && product.stock > 0 && (
              <Badge variant="secondary" className="absolute left-3 top-3">
                {toFa(product.stock)} عدد مانده
              </Badge>
            )}
          </div>
        </Link>

        <div className="flex flex-col gap-3 p-4">
          {product.brand && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium">{product.brand.name}</span>
              {product.ratingAvg > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {toFa(product.ratingAvg.toFixed(1))}
                  <span className="text-muted-foreground/70">({toFa(product.ratingCount)})</span>
                </span>
              )}
            </div>
          )}

          <Link href="#products" className="block">
            <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug transition-colors group-hover:text-primary">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-500" />
            <span>{warrantyText}</span>
          </div>

          <div className="mt-1 flex items-end justify-between gap-2">
            <div className="flex flex-col">
              {discount && product.discountPrice ? (
                <>
                  <span className="text-[11px] text-muted-foreground line-through">
                    {formatTomanCompact(product.price)}
                  </span>
                  <span className="text-base font-extrabold text-primary">
                    {formatTomanCompact(product.discountPrice)}
                  </span>
                </>
              ) : (
                <span className="text-base font-extrabold text-primary">
                  {formatTomanCompact(product.price)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <CompareToggle product={product as CompareProduct} />
              <Button
              size="icon"
              className="size-9 rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95"
              aria-label="افزودن به سبد خرید"
              onClick={(e) => {
                e.preventDefault();
                addItem({
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.discountPrice ?? product.price,
                  image: img,
                });
                toast.success("به سبد اضافه شد", {
                  description: product.name,
                });
              }}
            >
              <ShoppingBag className="size-4" />
            </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

/**
 * Shallow equality check for the memoized ProductCard.
 * Compares only the fields that drive the rendered output (identity +
 * price + discount + stock). Brand/rating/warranty/images are unlikely
 * to change without a price/stock update on a per-product basis, so we
 * treat them as stable across re-renders. Returns `true` when the new
 * props are considered equal (i.e. skip the re-render).
 */
function areProductCardPropsEqual(
  prev: { product: ProductCardData },
  next: { product: ProductCardData },
): boolean {
  const a = prev.product;
  const b = next.product;
  return (
    a.id === b.id &&
    a.price === b.price &&
    a.discountPrice === b.discountPrice &&
    a.stock === b.stock
  );
}

/**
 * Memoized ProductCard — skips re-renders when identity + price/stock
 * are unchanged. Use this in lists/grids. For tests or direct assertions,
 * use `ProductCardBase` instead (the unwrapped function).
 */
export const ProductCard = React.memo(ProductCardBase, areProductCardPropsEqual);
ProductCard.displayName = "ProductCard";

// Compact badge row for trust signals
export function TrustRow() {
  const items = [
    { icon: ShieldCheck, text: "گارانتی اورجینال" },
    { icon: Check, text: "ارسال رایگان" },
    { icon: Check, text: "پرداخت اقساطی" },
    { icon: Check, text: "۷ روز مهلت تست" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      {items.map((it) => (
        <span key={it.text} className="flex items-center gap-2 text-muted-foreground">
          <it.icon className="size-4 text-emerald-500" />
          {it.text}
        </span>
      ))}
    </div>
  );
}
