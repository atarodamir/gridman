"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StockCountdown } from "@/components/stock-countdown";
import { useCart } from "@/lib/cart-store";
import { formatToman, formatTomanCompact, discountPercent, toFa } from "@/lib/format";
import { toast } from "sonner";

export interface DealProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  images: string;
  brand?: { name: string } | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  warrantyMonths: number;
}

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

// Daily deal — single hero deal with countdown + big discount badge
export function DailyDeal({ product }: { product: DealProduct }) {
  const addItem = useCart((s) => s.addItem);
  const img = parseImg(product.images);
  const discount = discountPercent(product.price, product.discountPrice ?? undefined);
  if (!discount) return null;

  return (
    <Card className="overflow-hidden border-accent/30">
      <div className="grid md:grid-cols-2">
        {/* Image side */}
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-accent/10 via-background to-primary/5 md:aspect-auto">
          <Image
            src={img}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-8"
            priority
          />
          <Badge className="absolute right-4 top-4 size-16 flex-col rounded-full bg-accent p-0 text-accent-foreground shadow-lg">
            <span className="text-lg font-black leading-none">{toFa(discount)}٪</span>
            <span className="text-[9px]">تخفیف</span>
          </Badge>
        </div>

        {/* Details side */}
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center gap-2">
            <Flame className="size-5 text-accent" />
            <Badge variant="secondary" className="bg-accent/10 text-accent">
              پیشنهاد ویژه روز
            </Badge>
          </div>
          {product.brand && (
            <span className="text-sm text-muted-foreground">{product.brand.name}</span>
          )}
          <h3 className="text-2xl font-black leading-snug">{product.name}</h3>
          <p className="line-clamp-2 text-sm leading-7 text-muted-foreground">
            {product.description}
          </p>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {toFa(product.ratingAvg.toFixed(1))}
              <span className="text-muted-foreground">({toFa(product.ratingCount)} نظر)</span>
            </span>
          </div>

          <div className="flex items-end gap-3">
            <span className="text-3xl font-black text-primary">
              {formatToman(product.discountPrice ?? product.price)}
            </span>
            <span className="text-lg text-muted-foreground line-through">
              {formatTomanCompact(product.price)}
            </span>
          </div>

          {/* Countdown */}
          <div className="rounded-xl border border-accent/40 bg-accent/5 p-3">
            <StockCountdown hours={24} />
          </div>

          <div className="flex gap-2">
            <Button
              size="lg"
              className="flex-1 bg-primary text-primary-foreground"
              onClick={() => {
                addItem({
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.discountPrice ?? product.price,
                  image: img,
                });
                toast.success("به سبد اضافه شد", { description: product.name });
              }}
            >
              <ShoppingBag className="size-4" />
              افزودن به سبد
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#products">مشاهده</Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
