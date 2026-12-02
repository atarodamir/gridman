"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/stores";
import { formatPriceToman } from "@/lib/format";
import { BraceletRenderer, parseDesign } from "@/components/shared/bracelet-renderer";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const cart = useCart();
  const [mounted, setMounted] = useState(false);
  useState(() => setMounted(true));

  const total = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
  const freeThreshold = 2000000;
  const shipping = total >= freeThreshold ? 0 : 45000;

  if (!mounted) {
    return <div className="mx-auto max-w-7xl px-4 py-24" />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-6">
      <div className="relative mb-8 overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-8">
        <h1 className="text-xl font-black text-cream sm:text-2xl">سبد خرید</h1>
        <p className="mt-1 text-[13px] text-cream/65">
          {cart.items.length > 0
            ? `${cart.items.length.toLocaleString("fa-IR")} قلم کالا برای پرداخت آماده است`
            : "سبدت خالی است؛ بگذار چند سنگ قشنگ نشانت بدهیم"}
        </p>
      </div>

      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-dashed border-border bg-card/60 py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
            <ShoppingBag className="h-8 w-8 text-primary" />
          </span>
          <p className="text-base font-extrabold">هنوز چیزی انتخاب نکرده‌ای</p>
          <p className="text-[13px] text-muted-foreground">محصولات آماده را ببین یا دستبند اختصاصی‌ات را طراحی کن</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="rounded-full bg-primary px-6 py-3 text-[13px] font-extrabold text-primary-foreground">
              مشاهده محصولات
            </Link>
            <Link href="/bracelet-builder" className="flex items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-6 py-3 text-[13px] font-extrabold text-metal-ink">
              <Sparkles className="h-4 w-4" />
              شروع طراحی
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {cart.items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="flex items-center gap-4 rounded-3xl border border-border/60 bg-card p-4 stone-shadow"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-cream-deep">
                    {item.kind === "custom" ? (
                      <BraceletRenderer config={parseDesign(item.config)} width={64} />
                    ) : (
                       
                      <img src={item.image ?? "/images/cat-tumble.png"} alt={item.title} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[13.5px] font-extrabold">{item.title}</p>
                    {item.kind === "custom" && (
                      <span className="mt-1 inline-block rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-extrabold text-metal-ink">
                        طراحی اختصاصی تو
                      </span>
                    )}
                    <p className="mt-1 text-[12px] font-num font-bold text-primary">{formatPriceToman(item.price)}</p>
                  </div>
                  <div className="flex items-center rounded-full border border-border">
                    <button
                      type="button"
                      aria-label="کاهش"
                      onClick={() => cart.setQty(item.id, item.qty - 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-accent"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-[13px] font-extrabold font-num">{item.qty.toLocaleString("fa-IR")}</span>
                    <button
                      type="button"
                      aria-label="افزایش"
                      onClick={() => cart.setQty(item.id, item.qty + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-accent"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="حذف"
                    onClick={() => {
                      cart.remove(item.id);
                      toast.success("از سبد حذف شد");
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            <Link href="/products" className="mt-1 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-3.5 text-[13px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">
              <ArrowLeft className="h-4 w-4" />
              ادامه خرید
            </Link>
          </div>

          {/* summary */}
          <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow lg:sticky lg:top-24">
            <h2 className="text-base font-extrabold">خلاصه سفارش</h2>
            <div className="mt-4 flex flex-col gap-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">جمع کالاها</span>
                <span className="font-num font-bold">{formatPriceToman(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">هزینه ارسال</span>
                <span className={cn("font-num font-bold", shipping === 0 && "text-primary")}>
                  {shipping === 0 ? "رایگان" : formatPriceToman(shipping)}
                </span>
              </div>
              {shipping > 0 && (
                <p className="rounded-xl bg-gold/10 px-3 py-2 text-[11px] font-bold leading-5 text-metal-ink">
                  تا {formatPriceToman(freeThreshold - total)} دیگر، ارسال رایگان می‌شود!
                </p>
              )}
              <div className="my-1 h-px bg-border" />
              <div className="flex justify-between text-base">
                <span className="font-extrabold">مبلغ نهایی</span>
                <span className="font-num font-black text-primary">{formatPriceToman(total + shipping)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-extrabold text-primary-foreground shadow-lg transition-all hover:bg-emerald-deep active:scale-[0.98]"
            >
              <Truck className="h-4.5 w-4.5" />
              تکمیل سفارش و پرداخت
            </Link>
            <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">
              پرداخت امن از طریق درگاه بانکی · ارسال ۱ تا ۵ روز کاری
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
