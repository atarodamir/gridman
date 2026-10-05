"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/lib/wishlist-store";
import type { WishlistItem } from "@/lib/wishlist-store";
import { toast } from "sonner";
import { toFa } from "@/lib/format";

export function WishlistToggle({ product }: { product: WishlistItem }) {
  const { toggle, has, count } = useWishlist();
  const selected = has(product.id);
  return (
    <Button
      size="icon"
      variant="outline"
      aria-label={selected ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}
      aria-pressed={selected}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(product);
        if (added) {
          toast.success("به علاقه‌مندی اضافه شد", { description: product.name });
        } else {
          toast.info("از علاقه‌مندی حذف شد", { description: product.name });
        }
      }}
      className={`size-8 rounded-full ${
        selected
          ? "border-rose-500 bg-rose-500/10 text-rose-500"
          : "border-border bg-background/80 backdrop-blur"
      }`}
    >
      <Heart className={`size-4 ${selected ? "fill-current" : ""}`} />
    </Button>
  );
}
