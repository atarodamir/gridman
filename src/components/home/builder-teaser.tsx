"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Hammer, LayoutGrid, Sparkles, Users } from "lucide-react";

const STEPS = [
  {
    icon: LayoutGrid,
    title: "نوع و مدل را انتخاب کن",
    text: "دستبند، گردنبند یا تسبیح؛ ساده، دورشته یا بافت چرم.",
  },
  {
    icon: Sparkles,
    title: "مهره‌ها را بچین",
    text: "از پالت سنگ‌های طبیعی، مهره‌ها را مهره‌به‌مهره روی بوم بچین.",
  },
  {
    icon: Users,
    title: "قفل و سر را مشخص کن",
    text: "رنگ نخ، قفل و مهره‌های سر قفل را به سلیقه خودت انتخاب کن.",
  },
  {
    icon: Hammer,
    title: "ما با دست می‌سازیم",
    text: "کارگاه ما دقیقاً همان طراحی تو را می‌بافد و با شناسنامه می‌فرستد.",
  },
];

export function BuilderTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-[2rem] border border-border/60 bg-gradient-to-b from-card to-cream-deep/60 p-6 stone-shadow sm:p-10"
      >
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black text-foreground sm:text-3xl">چهار قدم تا ساخت زیورآلات شخصی‌سازی‌شده</h2>
          <p className="mt-2 text-sm text-muted-foreground">قیمت لحظه‌ای، سایز دقیق و پیش‌نمایش زنده؛ همه در زیورآلات‌ساز.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-3xl border border-border/50 bg-card p-5 transition-all hover:-translate-y-1 hover:border-gold/50 hover:shadow-lg"
            >
              <span className="absolute -left-3 -top-6 text-[64px] font-black text-secondary opacity-70 transition-opacity group-hover:opacity-100">
                {(i + 1).toLocaleString("fa-IR")}
              </span>
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-gold shadow-md">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-[15px] font-extrabold">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{s.text}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/bracelet-builder"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-extrabold text-primary-foreground shadow-xl transition-all hover:gap-3 hover:bg-emerald-deep"
          >
            <Sparkles className="h-4.5 w-4.5 text-gold" />
            باز کردن زیورآلات‌ساز
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
