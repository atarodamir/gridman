"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Gem, Hammer, ShieldCheck, Truck } from "lucide-react";

const chips = [
  { icon: ShieldCheck, label: "شناسنامه سنگ" },
  { icon: Hammer, label: "کارگاه دست‌ساز" },
  { icon: Truck, label: "ارسال سریع" },
  { icon: Gem, label: "گارانتی اصالت" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden emerald-surface grain">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 lg:grid-cols-2 lg:gap-4 lg:py-24 lg:px-6">
        {/* copy */}
        <div className="relative z-10 text-center lg:text-right">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold"
          >
            <Gem className="h-3.5 w-3.5" />
            گالری سنگ‌های طبیعی و دستبند
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-[34px] font-black leading-[1.25] text-cream sm:text-5xl lg:text-[56px] lg:leading-[1.2]"
          >
            مهره به مهره،
            <br />
            <span className="gold-text">مال خودت.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-md text-[15px] leading-7 text-cream/75 lg:mx-0"
          >
            سنگ طبیعی مناسب خودت را پیدا کن یا دستبند اختصاصی‌ات را با زیورآلات‌ساز آنلاین ما مهره‌به‌مهره طراحی کن؛
            ما با دست می‌بافیم و با شناسنامه سنگ به دستت می‌رسانیم.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          >
            <Link
              href="/bracelet-builder"
              className="group flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-extrabold text-gold-foreground shadow-lg shadow-gold/20 transition-all hover:gap-3 hover:shadow-xl hover:shadow-gold/30"
            >
              ساخت دستبند اختصاصی
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
            <Link
              href="/products"
              className="flex items-center gap-2 rounded-full border border-cream/25 px-7 py-3.5 text-sm font-extrabold text-cream transition-colors hover:border-cream/50 hover:bg-cream/10"
            >
              خرید محصولات آماده
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start"
          >
            {chips.map((c) => (
              <span
                key={c.label}
                className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80"
              >
                <c.icon className="h-3.5 w-3.5 text-gold" />
                {c.label}
              </span>
            ))}
          </motion.div>
        </div>

        {/* visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="relative aspect-square">
            {/* glow rings */}
            <div className="absolute inset-6 rounded-full border border-gold/20" />
            <div className="absolute inset-16 rounded-full border border-cream/10" />
            <div className="absolute -inset-4 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(200,162,94,0.18),transparent_65%)] blur-xl" />

            <div className="animate-spin-slower absolute inset-0">
              { }
              <img
                src="/images/hero-wheel.png"
                alt="چرخ سنگ‌های طبیعی"
                className="h-full w-full rounded-full object-cover shadow-2xl"
              />
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_55%,rgba(11,51,45,0.55)_100%)]" />
            </div>

            {/* center medallion */}
            <div className="absolute left-1/2 top-1/2 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-gold/40 bg-emerald-deep/85 text-center shadow-2xl backdrop-blur">
              <Gem className="h-7 w-7 text-gold" />
              <p className="mt-2 text-[13px] font-black leading-tight text-cream">۳۳ نوع سنگ</p>
              <p className="text-[11px] text-cream/60">طبیعی و شناسنامه‌دار</p>
            </div>

            {/* floating chips */}
            <motion.div
              className="animate-float-slow absolute -right-2 top-10 rounded-2xl border border-cream/15 bg-emerald-deep/80 px-4 py-2.5 text-[12px] font-bold text-cream shadow-xl backdrop-blur"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              ✦ دستبندهای دست‌باف
            </motion.div>
            <motion.div
              className="animate-float-slow absolute -left-2 bottom-14 rounded-2xl border border-cream/15 bg-emerald-deep/80 px-4 py-2.5 text-[12px] font-bold text-cream shadow-xl backdrop-blur"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              style={{ animationDelay: "1.4s" }}
            >
              ✦ زیورآلات‌ساز آنلاین
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* bottom wave */}
      <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
    </section>
  );
}
