"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BraceletRenderer, DesignConfig } from "@/components/shared/bracelet-renderer";
import { formatPriceToman } from "@/lib/format";
import { SectionHeading } from "@/components/shared/section-heading";

export type SampleLite = {
  id: string;
  slug: string;
  title: string;
  price: number;
  design: DesignConfig | null;
};

export function SamplesRail({ samples }: { samples: SampleLite[] }) {
  if (!samples.length) return null;
  return (
    <section className="relative overflow-hidden emerald-surface grain">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
        <SectionHeading
          title="نمونه‌کارهای ساخته‌شده"
          subtitle="ترکیب‌هایی که مشتری‌های ما در زیورآلات‌ساز چیدند؛ می‌توانی کپی کنی یا خودت بسازی"
          href="/products?sample=1"
          linkLabel="همه نمونه‌کارها"
          light
        />
        <div className="flex gap-4 overflow-x-auto pb-3 no-scrollbar" dir="rtl">
          {samples.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
              className="min-w-[220px] shrink-0 grow-0 basis-[46%] sm:basis-[30%] md:basis-[24%] lg:basis-[19%]"
            >
              <Link
                href={`/bracelet-builder?sample=${s.slug}`}
                className="group flex flex-col items-center gap-3 rounded-3xl border border-cream/12 bg-emerald-deep/50 p-4 text-center backdrop-blur transition-all hover:-translate-y-1 hover:border-gold/50"
              >
                <div className="text-cream/90 transition-transform duration-500 group-hover:scale-105">
                  <BraceletRenderer config={s.design} width={150} />
                </div>
                <div>
                  <p className="line-clamp-2 min-h-[2.5rem] text-[12.5px] font-bold leading-5 text-cream">{s.title}</p>
                  <p className="mt-1.5 text-[12px] font-num font-extrabold text-gold">{formatPriceToman(s.price)}</p>
                  <span className="mt-2 inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-bold text-gold transition-colors group-hover:bg-gold group-hover:text-gold-foreground">
                    چیدن همین ترکیب
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
