"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, ShoppingBag, Star, ShieldCheck, Check, Minus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart-store";
import { formatToman, formatTomanCompact, discountPercent, toFa } from "@/lib/format";
import { PriceHistoryChart } from "@/components/price-history-chart";
import { InstallmentCalculator } from "@/components/installment-calculator";
import { TtsButton } from "@/components/tts-button";
import { toast } from "sonner";

export interface QuickViewProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  longDescription?: string | null;
  price: number;
  discountPrice?: number | null;
  currency: string;
  condition: string;
  warrantyMonths: number;
  images: string;
  specs: string;
  brand?: { name: string } | null;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  priceValidUntil?: string | null;
}

function parseImages(s: string): string[] {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

function parseSpecs(s: string): Record<string, string> {
  try {
    const o = JSON.parse(s);
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

export function QuickViewButton({ product }: { product: QuickViewProduct }) {
  const [open, setOpen] = React.useState(false);
  const addItem = useCart((s) => s.addItem);
  const images = parseImages(product.images);
  const img = images[0] || "/logo.svg";
  const specs = parseSpecs(product.specs);
  const discount = discountPercent(product.price, product.discountPrice ?? undefined);

  return (
    <>
      <Button
        size="icon"
        variant="outline"
        aria-label="نمایش سریع"
        className="absolute bottom-3 left-3 size-8 rounded-full border-border bg-background/80 backdrop-blur opacity-0 transition-opacity group-hover:opacity-100"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <Eye className="size-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl overflow-hidden p-0">
          <DialogTitle className="sr-only">{product.name}</DialogTitle>
          <DialogDescription className="sr-only">
            مشخصات کامل محصول {product.name}
          </DialogDescription>
          <button
            onClick={() => setOpen(false)}
            className="absolute left-3 top-3 z-20 flex size-8 items-center justify-center rounded-full bg-background/80 backdrop-blur hover:bg-background"
            aria-label="بستن"
          >
            <X className="size-4" />
          </button>
          <div className="grid max-h-[85vh] grid-cols-1 md:grid-cols-2">
            {/* Image */}
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-muted/40 to-muted/10">
              <Image
                src={img}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-8"
                priority
              />
              {discount && (
                <Badge className="absolute right-3 top-3 bg-accent text-accent-foreground">
                  {toFa(discount)}٪ تخفیف
                </Badge>
              )}
            </div>

            {/* Details */}
            <ScrollArea className="ap-scroll max-h-[85vh]">
              <div className="flex flex-col gap-3 p-5">
                {product.brand && (
                  <Badge variant="secondary" className="self-start">
                    {product.brand.name}
                  </Badge>
                )}
                <h2 className="text-xl font-black leading-snug">{product.name}</h2>

                <div className="flex items-center gap-3 text-sm">
                  {product.ratingAvg > 0 && (
                    <span className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-4 ${
                            i < Math.round(product.ratingAvg)
                              ? "fill-amber-400 text-amber-400"
                              : "fill-muted text-muted"
                          }`}
                        />
                      ))}
                      <span className="ms-1 font-bold">{toFa(product.ratingAvg.toFixed(1))}</span>
                      <span className="text-muted-foreground">({toFa(product.ratingCount)})</span>
                    </span>
                  )}
                  <span className="text-muted-foreground">•</span>
                  <span className="text-emerald-600">
                    {product.stock > 0 ? `${toFa(product.stock)} عدد موجود` : "ناموجود"}
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-end gap-3">
                  <span className="text-2xl font-black text-primary">
                    {formatToman(product.discountPrice ?? product.price)}
                  </span>
                  {discount && product.discountPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatTomanCompact(product.price)}
                    </span>
                  )}
                </div>

                {/* Trust signals */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="size-4 text-emerald-500" />
                    گارانتی {toFa(product.warrantyMonths)} ماهه
                  </span>
                  <span className="flex items-center gap-1">
                    <Check className="size-4 text-emerald-500" />
                    ارسال رایگان
                  </span>
                </div>

                <Separator />

                {/* Description (answer-first) */}
                <p className="text-sm leading-7 text-muted-foreground">
                  {product.description}
                </p>
                <TtsButton
                  text={`${product.name}. ${product.description}`}
                  label="گوش دادن به توضیحات"
                />

                {product.longDescription && (
                  <p className="text-xs leading-6 text-muted-foreground/80">
                    {product.longDescription}
                  </p>
                )}

                <Separator />

                {/* Specs */}
                <div>
                  <h3 className="mb-2 text-sm font-bold">مشخصات فنی</h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-2">
                    {Object.entries(specs).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-start justify-between gap-3 border-b border-border/30 py-1.5 text-xs"
                      >
                        <dt className="shrink-0 font-bold text-muted-foreground">{k}</dt>
                        <dd className="text-left font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Price history chart */}
                <PriceHistoryChart slug={product.slug} />

                <Separator />

                {/* Installment calculator */}
                <InstallmentCalculator basePrice={product.discountPrice ?? product.price} />

                {/* Actions */}
                <div className="mt-3 flex gap-2">
                  <Button
                    className="flex-1 bg-primary text-primary-foreground"
                    disabled={product.stock === 0}
                    onClick={() => {
                      addItem({
                        id: product.id,
                        slug: product.slug,
                        name: product.name,
                        price: product.discountPrice ?? product.price,
                        image: img,
                      });
                      toast.success("به سبد اضافه شد", { description: product.name });
                      setOpen(false);
                    }}
                  >
                    <ShoppingBag className="size-4" />
                    افزودن به سبد
                  </Button>
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    بستن
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
