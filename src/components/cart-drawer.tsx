"use client";

import * as React from "react";
import Image from "next/image";
import { ShoppingBag, X, Plus, Minus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CouponInput } from "@/components/alerts-and-coupon";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/lib/cart-store";
import { formatToman, toFa } from "@/lib/format";
import { toast } from "sonner";

export function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, removeItem, total, count, clear } =
    useCart();
  const [checkingOut, setCheckingOut] = React.useState(false);
  const [couponDiscount, setCouponDiscount] = React.useState(0);
  const [couponCode, setCouponCode] = React.useState("");

  const finalTotal = Math.max(0, total() - couponDiscount);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    setTimeout(() => {
      setCheckingOut(false);
      clear();
      closeCart();
      setCouponDiscount(0);
      setCouponCode("");
      toast.success("سفارش ثبت شد!", {
        description: `مبلغ ${formatToman(finalTotal)}${couponCode ? ` (کد ${couponCode})` : ""} — همکاران ما برای تایید تماس می‌گیرند.`,
      });
    }, 1200);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => (o ? null : closeCart())}>
      <SheetContent
        side="left"
        className="flex w-full flex-col p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b p-5 text-right">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-5 text-primary" />
              <SheetTitle className="text-lg">سبد خرید</SheetTitle>
              {count() > 0 && (
                <Badge className="bg-primary text-primary-foreground">
                  {toFa(count())}
                </Badge>
              )}
            </div>
          </div>
          <SheetDescription className="sr-only">
            لیست محصولات انتخابی شما
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground">
            <ShoppingBag className="size-12 opacity-30" />
            <p>سبد خرید شما خالی است.</p>
            <Button variant="outline" onClick={closeCart}>
              مشاهده محصولات
            </Button>
          </div>
        ) : (
          <ScrollArea className="ap-scroll flex-1">
            <div className="flex flex-col gap-3 p-4">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted/40">
                    {it.image && (
                      <Image
                        src={it.image}
                        alt={it.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="line-clamp-2 text-xs font-bold">{it.name}</p>
                    <span className="text-sm font-extrabold text-primary">
                      {formatToman(it.price)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div
                        className="flex items-center rounded-full border"
                        role="group"
                        aria-label={`تعداد ${it.name}`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => setQuantity(it.id, it.quantity - 1)}
                          aria-label={`کاهش تعداد ${it.name}`}
                        >
                          <Minus className="size-3" aria-hidden="true" />
                        </Button>
                        <span
                          className="w-6 text-center text-sm font-bold"
                          aria-live="polite"
                          aria-atomic="true"
                        >
                          <span className="sr-only">تعداد: </span>
                          {toFa(it.quantity)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => setQuantity(it.id, it.quantity + 1)}
                          aria-label={`افزایش تعداد ${it.name}`}
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-destructive hover:text-destructive"
                        onClick={() => removeItem(it.id)}
                        aria-label={`حذف ${it.name} از سبد`}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {items.length > 0 && (
          <SheetFooter className="border-t p-5">
            {/* Coupon input */}
            <div className="mb-3">
              <CouponInput
                cartTotal={total()}
                onApplied={(d, c) => { setCouponDiscount(d); setCouponCode(c); }}
              />
            </div>
            {couponDiscount > 0 && (
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-emerald-600">تخفیف کد {couponCode}</span>
                <span className="font-bold text-emerald-600">- {formatToman(couponDiscount)}</span>
              </div>
            )}
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">مبلغ کل</span>
              <span className="text-lg font-extrabold text-primary">
                {formatToman(finalTotal)}
              </span>
            </div>
            <Separator className="mb-3" />
            <Button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full bg-primary text-primary-foreground"
              size="lg"
            >
              {checkingOut ? "در حال ثبت..." : "تکمیل سفارش"}
            </Button>
            <Button variant="ghost" onClick={clear} className="text-xs">
              پاک کردن سبد
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
