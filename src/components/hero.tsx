"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ShieldCheck,
  Truck,
  BadgeCheck,
  Sparkles,
  Star,
  Instagram,
  Zap,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toFa } from "@/lib/format";

export function Hero({ heroImage }: { heroImage: string }) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-primary/8 via-background to-background"
    >
      {/* Decorative animated gradient mesh */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-32 -top-40 size-[32rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -left-24 top-24 size-80 rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/3 size-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="container relative mx-auto max-w-7xl px-4 py-12 md:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
          {/* Text side */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-start gap-5"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary backdrop-blur"
            >
              <Sparkles className="size-3.5" />
              مرجع خرید موبایل اورجینال در ایران از ۱۳۸۹
              <span className="ms-1 flex size-1.5">
                <span className="absolute inline-flex size-1.5 animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl font-black leading-[1.1] tracking-tight md:text-6xl">
              خرید گوشی{" "}
              <span className="relative inline-block">
                <span className="ap-gradient-text">اورجینال</span>
                <motion.svg
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="absolute -bottom-2 left-0 w-full text-accent"
                  height="6"
                  viewBox="0 0 200 6"
                  fill="none"
                >
                  <motion.path
                    d="M2 3 Q 100 1, 198 3"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>{" "}
              با گارانتی واقعی
            </h1>

            {/* Answer-first paragraph (GEO/AIO) */}
            <p className="max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
              فروشگاه <strong className="text-foreground">ApplePlus اصفهان</strong>{" "}
              در خیابان فردوسی، آیفون، سامسونگ و شیائومی را با{" "}
              <strong className="text-foreground">گارانتی ۱۸ ماهه</strong>، ارسال
              رایگان به سراسر ایران و ۷ روز مهلت تست عرضه می‌کند؛ با بیش از ۳۴۰
              هزار دنبال‌کننده در اینستاگرام، مرجع آنلاین خرید موبایل در ایران است.
            </p>

            {/* CTAs */}
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-7 shadow-lg shadow-primary/30">
                <Link href="#products">
                  مشاهده محصولات
                  <ChevronLeft className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-2 px-7 backdrop-blur"
              >
                <Link href="#used-phone">استعلام قیمت گوشی دست دوم</Link>
              </Button>
            </div>

            {/* Trust signals */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {[
                { icon: ShieldCheck, text: "گارانتی ۱۸ ماهه" },
                { icon: Truck, text: "ارسال رایگان" },
                { icon: BadgeCheck, text: "اورجینال تضمینی" },
              ].map((t, i) => (
                <motion.span
                  key={t.text}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-1.5"
                >
                  <t.icon className="size-4 text-emerald-500" />
                  {t.text}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Image side — full-bleed hero with floating cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="relative mx-auto aspect-[4/3] w-full max-w-xl lg:aspect-square"
          >
            {/* Glow behind */}
            <div className="absolute inset-6 rounded-[2.5rem] bg-gradient-to-tr from-primary/30 via-accent/20 to-primary/20 blur-2xl" />

            {/* Main hero image */}
            <Image
              src="/hero-phones.png"
              alt="مجموعه گوشی‌های پرچم‌دار آیفون، سامسونگ و شیائومی در فروشگاه ApplePlus اصفهان"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="relative z-10 rounded-[2rem] object-contain drop-shadow-2xl"
            />

            {/* Floating rating card */}
            <motion.div
              initial={{ opacity: 0, y: 20, x: -20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ delay: 0.7, type: "spring" }}
              className="absolute -left-2 top-8 z-20 flex items-center gap-2 rounded-2xl border bg-card/90 p-3 shadow-xl backdrop-blur-md md:-left-6"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-amber-400/15">
                <Star className="size-5 fill-amber-400 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {toFa("۴.۸")} از {toFa("۱٬۲۴۷")} نظر
                </div>
              </div>
            </motion.div>

            {/* Floating warranty card */}
            <motion.div
              initial={{ opacity: 0, y: -20, x: 20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ delay: 0.9, type: "spring" }}
              className="absolute -right-1 top-1/3 z-20 flex items-center gap-2 rounded-2xl border bg-card/90 p-3 shadow-xl backdrop-blur-md md:-right-4"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-emerald-500/15">
                <ShieldCheck className="size-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-xs font-bold">گارانتی شرکتی</div>
                <div className="text-[10px] text-muted-foreground">
                  {toFa("۱۸")} ماهه اورجینال
                </div>
              </div>
            </motion.div>

            {/* Floating instagram card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, type: "spring" }}
              className="absolute bottom-6 -left-2 z-20 flex items-center gap-2 rounded-2xl border bg-card/90 p-3 shadow-xl backdrop-blur-md md:left-4"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-500 via-rose-500 to-amber-400 text-white">
                <Instagram className="size-5" />
              </div>
              <div>
                <div className="text-xs font-bold">{toFa("۳۴۰K")}</div>
                <div className="text-[10px] text-muted-foreground">دنبال‌کننده</div>
              </div>
            </motion.div>

            {/* Floating badge: best price */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.3, type: "spring" }}
              className="absolute -bottom-2 right-8 z-20 flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground shadow-lg"
            >
              <Zap className="size-3.5" />
              بهترین قیمت روز ایران
            </motion.div>
          </motion.div>
        </div>

        {/* Stats bar at bottom of hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-10 grid grid-cols-2 gap-3 border-t border-border/40 pt-6 md:grid-cols-4"
        >
          {[
            { icon: Instagram, value: `${toFa("۳۴۰K")}+`, label: "دنبال‌کننده اینستاگرام" },
            { icon: Award, value: toFa("۱۵"), label: "سال تجربه بازار موبایل" },
            { icon: ShieldCheck, value: toFa("۱۸"), label: "ماه گارانتی شرکتی" },
            { icon: BadgeCheck, value: `${toFa("۷")} روز`, label: "مهلت تست و مرجوعی" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </div>
              <div>
                <div className="text-xl font-black text-foreground md:text-2xl">
                  {s.value}
                </div>
                <div className="text-[11px] text-muted-foreground md:text-xs">
                  {s.label}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
