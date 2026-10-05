"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Package, Plus, Save, ShoppingBag, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useCart } from "@/lib/cart-store";
import { formatToman, formatTomanCompact, toFa } from "@/lib/format";
import { toast } from "sonner";

export interface Bundle {
  id: string;
  name: string;
  slug: string;
  description: string;
  discountPercent: number;
  price: number;
  image?: string | null;
  items: {
    productId: string;
    quantity: number;
    product: {
      id: string;
      name: string;
      slug: string;
      images: string;
      price: number;
    };
  }[];
}

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

export function BundleCard({ bundle }: { bundle: Bundle }) {
  const addItem = useCart((s) => s.addItem);
  const originalTotal = bundle.items.reduce(
    (sum, it) => sum + Number(it.product.price) * it.quantity,
    0
  );
  const savings = originalTotal - Number(bundle.price);
  const savingsPercent = originalTotal > 0 ? Math.round((savings / originalTotal) * 100) : 0;

  const addAll = () => {
    bundle.items.forEach((it) => {
      addItem({
        id: it.product.id,
        slug: it.product.slug,
        name: it.product.name,
        price: it.product.price,
        image: parseImg(it.product.images),
      });
    });
    toast.success("بسته به سبد اضافه شد", { description: bundle.name });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
    >
      <Card className="group h-full overflow-hidden border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/5">
        {/* Header */}
        <div className="flex items-center justify-between bg-primary/5 p-4">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="size-5" />
            </div>
            <span className="text-sm font-bold">{bundle.name}</span>
          </div>
          <Badge className="bg-accent text-accent-foreground">
            <Save className="size-3" />
            {toFa(savingsPercent || bundle.discountPercent)}٪ صرفه‌جویی
          </Badge>
        </div>

        {/* Items */}
        <div className="p-4">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            {bundle.items.slice(0, 4).map((it, i) => (
              <div key={it.product.id} className="flex items-center">
                <div className="relative size-16 overflow-hidden rounded-lg bg-muted/40">
                  <Image
                    src={parseImg(it.product.images)}
                    alt={it.product.name}
                    fill
                    sizes="64px"
                    className="object-contain p-1.5"
                  />
                </div>
                {i < bundle.items.length - 1 && i < 3 && (
                  <Plus className="mx-1 size-3 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          <p className="mb-3 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {bundle.description}
          </p>

          <ul className="mb-4 space-y-1">
            {bundle.items.map((it) => (
              <li key={it.product.id} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Check className="size-3 text-emerald-500" />
                <span className="line-clamp-1">{it.product.name}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-end justify-between border-t pt-3">
            <div>
              <div className="text-[10px] text-muted-foreground line-through">
                {formatTomanCompact(originalTotal)}
              </div>
              <div className="text-lg font-black text-primary">
                {formatToman(bundle.price)}
              </div>
              <div className="text-[10px] font-bold text-emerald-600">
                {toFa(savingsPercent || bundle.discountPercent)}٪ ارزان‌تر
              </div>
            </div>
            <Button
              size="sm"
              onClick={addAll}
              className="bg-primary text-primary-foreground"
            >
              <ShoppingBag className="size-4" />
              افزودن بسته
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
