"use client";

import * as React from "react";
import Image from "next/image";
import { Heart, X, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { formatToman, toFa } from "@/lib/format";
import { toast } from "sonner";

export function WishlistButton() {
  const count = useWishlist((s) => s.items.length);
  const [open, setOpen] = React.useState(false);
  const items = useWishlist((s) => s.items);
  const remove = useWishlist((s) => s.remove);
  const addItem = useCart((s) => s.addItem);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="relative rounded-full"
        onClick={() => setOpen(true)}
        aria-label="علاقه‌مندی‌ها"
      >
        <Heart className="size-5" />
        {count > 0 && (
          <Badge className="absolute -left-1 -top-1 size-5 rounded-full bg-rose-500 p-0 text-[10px] text-white">
            {toFa(count)}
          </Badge>
        )}
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-20"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[70vh] w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4">
              <div className="flex items-center gap-2">
                <Heart className="size-5 text-rose-500" />
                <h2 className="font-black">علاقه‌مندی‌ها ({toFa(count)})</h2>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="size-8 rounded-full"
                onClick={() => setOpen(false)}
                aria-label="بستن"
              >
                <X className="size-4" />
              </Button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-3 p-8 text-center text-muted-foreground">
                <Heart className="size-12 opacity-30" />
                <p>لیست علاقه‌مندی شما خالی است.</p>
              </div>
            ) : (
              <div className="ap-scroll max-h-[55vh] overflow-auto">
                <ul className="divide-y divide-border/40">
                  {items.map((it) => (
                    <li key={it.id} className="flex items-center gap-3 p-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted/40">
                        {it.image && (
                          <Image
                            src={it.image}
                            alt={it.name}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-xs font-bold">{it.name}</p>
                        <span className="text-sm font-black text-primary">
                          {formatToman(it.price)}
                        </span>
                      </div>
                      <Button
                        size="icon"
                        className="size-8 rounded-full bg-primary text-primary-foreground"
                        aria-label="افزودن به سبد"
                        onClick={() => {
                          addItem({
                            id: it.id,
                            slug: it.slug,
                            name: it.name,
                            price: it.price,
                            image: it.image,
                          });
                          toast.success("به سبد اضافه شد", { description: it.name });
                        }}
                      >
                        <ShoppingBag className="size-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8 rounded-full text-rose-500"
                        aria-label="حذف از علاقه‌مندی"
                        onClick={() => remove(it.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
