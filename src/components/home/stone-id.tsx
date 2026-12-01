"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Phone } from "lucide-react";
import { faNum } from "@/lib/format";

export type ArticleLite = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image?: string | null;
  readTime: number;
};

export function StoneIdSection({ articles }: { articles: ArticleLite[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl lg:text-[28px]">هر سنگ یک شناسنامه داره</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">قبل از انتخاب، با خواص، چاکرا و نگهداری سنگ آشنا شو.</p>
          <span className="mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
        </div>
        <Link
          href="/articles"
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-all hover:gap-2.5 hover:border-primary/40 hover:text-primary"
        >
          همه مقاله‌ها
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {articles.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href={`/articles/${a.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card stone-shadow transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-cream-deep">
                { }
                <img
                  src={a.image ?? "/images/a-amethyst.png"}
                  alt={a.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                  <Clock className="h-3 w-3" />
                  {faNum(a.readTime)} دقیقه
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="text-[15px] font-extrabold leading-6 transition-colors group-hover:text-primary">{a.title}</h3>
                <p className="line-clamp-3 text-[13px] leading-6 text-muted-foreground">{a.excerpt}</p>
                <span className="mt-auto pt-2 text-[12px] font-bold text-primary transition-all group-hover:gap-1 inline-flex items-center gap-1">
                  خواندن کامل
                  <ArrowLeft className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function FaqSection({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-[2rem] emerald-surface grain p-7 text-cream">
          <h2 className="text-2xl font-black leading-relaxed">جواب سوالت اینجاست</h2>
          <p className="mt-3 text-sm leading-7 text-cream/70">
            سوالی که جوابش را پیدا نکردی؟ با کارشناسان ما تماس بگیر؛ شنبه تا پنجشنبه، ۹ تا ۱۸ پاسخگو هستیم.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href="tel:02144636169"
              dir="ltr"
              className="flex items-center justify-between gap-3 rounded-2xl border border-cream/20 bg-cream/5 px-5 py-3.5 transition-colors hover:border-gold"
            >
              <span className="font-num text-lg font-extrabold">۰۲۱-۴۴۶۳۶۱۶۹</span>
              <Phone className="h-5 w-5 text-gold" />
            </a>
            <a
              href="tel:09122281192"
              dir="ltr"
              className="flex items-center justify-between gap-3 rounded-2xl border border-cream/20 bg-cream/5 px-5 py-3.5 transition-colors hover:border-gold"
            >
              <span className="font-num text-lg font-extrabold">۰۹۱۲-۲۲۸۱۱۹۲</span>
              <Phone className="h-5 w-5 text-gold" />
            </a>
            <Link
              href="/bracelet-builder"
              className="mt-1 flex items-center justify-center gap-2 rounded-2xl bg-gold px-5 py-3.5 text-sm font-extrabold text-gold-foreground transition-opacity hover:opacity-90"
            >
              شروع طراحی دستبند
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((f, i) => (
            <motion.details
              key={f.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group rounded-2xl border border-border/60 bg-card px-5 open:border-gold/50 open:shadow-md"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[14px] font-extrabold [&::-webkit-details-marker]:hidden">
                {f.question}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-transform group-open:rotate-45 group-open:border-gold group-open:text-gold">
                  +
                </span>
              </summary>
              <p className="pb-5 text-[13px] leading-7 text-muted-foreground">{f.answer}</p>
            </motion.details>
          ))}
        </div>
      </div>
    </section>
  );
}
