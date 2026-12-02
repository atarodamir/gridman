"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BadgeCheck, CheckCircle2, Package, Sparkles, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/stores";
import { formatPriceToman } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postal, setPostal] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);

  const total = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = total >= 2000000 ? 0 : 45000;
  const grand = total + shipping;

  const submit = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error("نام، شماره تماس و آدرس را کامل کن");
      return;
    }
    if (!/^0?9\d{9}$/.test(phone.trim().replace(/\s/g, ""))) {
      toast.error("شماره موبایل معتبر نیست (مثلاً ۰۹۱۲...)");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          address,
          postalCode: postal,
          note,
          items: cart.items.map((i) => ({
            title: i.title,
            qty: i.qty,
            price: i.price,
            kind: i.kind,
            config: i.kind === "custom" ? i.config : undefined,
          })),
          total: grand,
        }),
      });
      if (res.ok) {
        const { code } = await res.json();
        setOrderCode(code);
        cart.clear();
        toast.success("سفارش ثبت شد!", { description: `کد پیگیری: ${code}` });
      } else {
        const data = await res.json();
        toast.error(data.error ?? "ثبت سفارش ناموفق بود");
      }
    } finally {
      setSending(false);
    }
  };

  if (orderCode) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 14 }}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-accent"
        >
          <CheckCircle2 className="h-12 w-12 text-primary" />
        </motion.div>
        <h1 className="mt-6 text-2xl font-black">سفارشت با موفقیت ثبت شد!</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          ممنون که سنگ‌آرا را انتخاب کردی. همکاران ما به‌زودی برای هماهنگی ارسال با تو تماس می‌گیرند.
          <br />
          کد پیگیری سفارش:
        </p>
        <span className="mt-2 rounded-2xl bg-accent px-5 py-2.5 text-lg font-black font-num tracking-wide text-primary" dir="ltr">
          {orderCode}
        </span>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="rounded-full bg-primary px-6 py-3 text-[13px] font-extrabold text-primary-foreground">
            ادامه خرید
          </Link>
          <Link href="/bracelet-builder" className="flex items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-6 py-3 text-[13px] font-extrabold text-[#8a6d3a]">
            <Sparkles className="h-4 w-4" />
            طراحی بعدی
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <Package className="h-14 w-14 text-muted-foreground/50" />
        <h1 className="mt-4 text-xl font-black">سبد خرید خالی است</h1>
        <Link href="/products" className="mt-4 rounded-full bg-primary px-6 py-3 text-[13px] font-extrabold text-primary-foreground">
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 lg:px-6">
      <h1 className="mb-6 text-xl font-black sm:text-2xl">تکمیل سفارش</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow"
        >
          <h2 className="text-base font-extrabold">اطلاعات ارسال</h2>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-muted-foreground">نام و نام خانوادگی *</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                className="rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary/50"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-muted-foreground">شماره موبایل *</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="۰۹۱۲..."
                dir="ltr"
                className="rounded-2xl border border-input bg-background px-4 py-3 text-left text-sm font-num outline-none transition-colors focus:border-primary/50"
              />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[12px] font-bold text-muted-foreground">آدرس کامل *</span>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                placeholder="استان، شهر، خیابان، پلاک..."
                className="resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary/50"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-muted-foreground">کد پستی</span>
              <input
                value={postal}
                onChange={(e) => setPostal(e.target.value)}
                dir="ltr"
                className="rounded-2xl border border-input bg-background px-4 py-3 text-left text-sm font-num outline-none transition-colors focus:border-primary/50"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-muted-foreground">یادداشت سفارش</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثلاً هدیه است؛ کارت تبریک بگذارید"
                className="rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary/50"
              />
            </label>
          </div>

          <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 p-4">
            <p className="flex items-center gap-2 text-[13px] font-extrabold text-[#8a6d3a]">
              <BadgeCheck className="h-4 w-4" />
              پرداخت در محل یا کارت‌به‌کارت (حالت نمایشی)
            </p>
            <p className="mt-1.5 text-[12px] leading-6 text-[#8a6d3a]/80">
              در این نسخه نمایشی، پس از ثبت سفارش، هماهنگی پرداخت تلفنی انجام می‌شود.
            </p>
          </div>
        </motion.div>

        <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow lg:sticky lg:top-24">
          <h2 className="text-base font-extrabold">سفارش شما</h2>
          <div className="mt-3 flex max-h-44 flex-col gap-2 overflow-y-auto">
            {cart.items.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-2 rounded-2xl bg-cream-deep/60 px-3.5 py-2.5 text-[12.5px]">
                <span className="line-clamp-1 font-bold">{i.title}</span>
                <span className="shrink-0 font-num text-muted-foreground">×{i.qty.toLocaleString("fa-IR")}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 text-[13px]">
            <div className="flex justify-between">
              <span className="text-muted-foreground">جمع کالاها</span>
              <span className="font-num font-bold">{formatPriceToman(total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">ارسال</span>
              <span className={cn("font-num font-bold", shipping === 0 && "text-primary")}>
                {shipping === 0 ? "رایگان" : formatPriceToman(shipping)}
              </span>
            </div>
            <div className="my-1 h-px bg-border" />
            <div className="flex justify-between text-base">
              <span className="font-extrabold">مبلغ نهایی</span>
              <span className="font-num font-black text-primary">{formatPriceToman(grand)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={sending}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-extrabold text-primary-foreground shadow-lg transition-all hover:bg-emerald-deep active:scale-[0.98] disabled:opacity-50"
          >
            <Truck className="h-4.5 w-4.5" />
            {sending ? "در حال ثبت…" : "ثبت نهایی سفارش"}
          </button>
        </div>
      </div>
    </div>
  );
}
