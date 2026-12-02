"use client";

import Link from "next/link";
import { Gem, Instagram, MapPin, Phone, Send, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const quickLinks = [
  { href: "/products", label: "محصولات" },
  { href: "/bracelet-builder", label: "زیورآلات‌ساز" },
  { href: "/properties", label: "خواص سنگ‌ها" },
  { href: "/birth-month", label: "سنگ ماه تولد" },
  { href: "/articles", label: "شناسنامه سنگ‌ها" },
  { href: "/about", label: "درباره سنگ آرا" },
];

const branches = [
  {
    title: "شعبه تک‌فروشی تهران",
    address: "بزرگراه ستاری شمال، مجتمع تجاری کوروش، طبقه ۱+، واحد ۱۰",
  },
  {
    title: "شعبه پخش عمده (بازار بزرگ)",
    address: "ناصرخسرو، کوچه مروی، پاساژ رضا، طبقه همکف، واحد ۱۳۷",
  },
  {
    title: "شعبه دوم پخش عمده",
    address: "ناصرخسرو، کوچه مروی، پاساژ رضا، طبقه اول، واحد ۱۷۳",
  },
  {
    title: "دفتر مرکزی",
    address: "تهران، شهرک اکباتان، خیابان نفیسی",
  },
];

export function Footer() {
  return (
    <footer className="mt-auto">
      {/* CTA strip */}
      <div className="mx-auto max-w-7xl px-4 pb-10 lg:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="emerald-surface grain relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-10 lg:flex-row lg:justify-between lg:text-right"
        >
          <div className="max-w-xl">
            <h2 className="text-xl font-black leading-relaxed text-cream sm:text-2xl">
              سنگ مناسب خودت رو پیدا کردی؟
              <br />
              حالا زیورآلاتش رو مهره‌به‌مهره بساز.
            </h2>
            <p className="mt-3 text-sm text-cream/70">
              با زیورآلات‌ساز سنگ‌آرا، دستبند و گردنبند اختصاصی خودت را طراحی کن؛ ما با دست می‌بافیم.
            </p>
          </div>
          <Link
            href="/bracelet-builder"
            className="group inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-extrabold text-primary shadow-lg transition-all hover:gap-3 hover:shadow-xl"
          >
            <Sparkles className="h-4 w-4 text-gold" />
            شروع طراحی
          </Link>
        </motion.div>
      </div>

      <div className="emerald-surface grain relative text-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-6">
          {/* brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream/10 text-gold">
                <Gem className="h-6 w-6" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-lg font-black">سنگ آرا</span>
                <span className="mt-1 text-[10px] text-cream/60">گالری سنگ‌های طبیعی</span>
              </span>
            </div>
            <p className="text-[13px] leading-6 text-cream/70">
              فروشگاه تخصصی سنگ‌های طبیعی و زیورآلات؛ از دستبندهای دست‌باف تا سنگ‌های کلکسیونی. با گارانتی اصالت و شناسنامه سنگ.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="اینستاگرام"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 transition-colors hover:border-gold hover:text-gold"
              >
                <Instagram className="h-4.5 w-4.5" />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noreferrer"
                aria-label="تلگرام"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 transition-colors hover:border-gold hover:text-gold"
              >
                <Send className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          {/* quick links */}
          <div>
            <h3 className="mb-4 text-sm font-black text-gold">دسترسی سریع</h3>
            <ul className="flex flex-col gap-2.5">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group flex items-center gap-2 text-[13px] text-cream/75 transition-colors hover:text-cream">
                    <span className="h-1 w-1 rounded-full bg-gold/60 transition-all group-hover:w-3" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* branches */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-sm font-black text-gold">شعبه‌ها و تماس</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {branches.map((b) => (
                <div key={b.title} className="flex items-start gap-2.5 rounded-2xl border border-cream/10 bg-cream/5 p-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="text-[13px] font-bold">{b.title}</p>
                    <p className="mt-1 text-[12px] leading-5 text-cream/65">{b.address}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href="tel:02144636169"
                className="flex items-center gap-2 rounded-full border border-cream/20 px-4 py-2 text-[13px] font-bold font-num transition-colors hover:border-gold hover:text-gold"
                dir="ltr"
              >
                <Phone className="h-3.5 w-3.5" />
                ۰۲۱-۴۴۶۳۶۱۶۹
              </a>
              <a
                href="tel:09122281192"
                className="flex items-center gap-2 rounded-full border border-cream/20 px-4 py-2 text-[13px] font-bold font-num transition-colors hover:border-gold hover:text-gold"
                dir="ltr"
              >
                <Phone className="h-3.5 w-3.5" />
                ۰۹۱۲-۲۲۸۱۱۹۲
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-cream/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-[12px] text-cream/55 sm:flex-row lg:px-6">
            <p>© ۱۴۰۳ سنگ آرا؛ تمامی حقوق مادی و معنوی محفوظ است.</p>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5">
                <Gem className="h-3 w-3 text-gold" />
                نماد اعتماد الکترونیکی
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5">
                پرداخت امن
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
