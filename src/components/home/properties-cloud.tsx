"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export type PropertyLite = { id: string; slug: string; title: string };

export function PropertiesCloud({ properties }: { properties: PropertyLite[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow sm:p-10">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-bold text-[#8a6d3a]">
            <Sparkles className="h-3.5 w-3.5" />
            خواص سنگ‌ها
          </span>
          <h2 className="mt-4 text-2xl font-black text-foreground sm:text-3xl">
            سنگی که دنبالش هستی، از اینجا شروع می‌شود
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">حال و هوای امروزت چیست؟ یک خاصیت انتخاب کن.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          {properties.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.02, 0.4) }}
            >
              <Link
                href={`/products?property=${p.slug}`}
                className={`inline-block rounded-full border px-4 py-2 text-[13px] font-bold transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  i % 3 === 0
                    ? "border-gold/50 bg-gold/10 text-[#8a6d3a] hover:bg-gold/20"
                    : i % 3 === 1
                      ? "border-border bg-cream-deep text-foreground hover:border-primary/40 hover:text-primary"
                      : "border-primary/30 bg-accent text-primary hover:bg-accent/80"
                }`}
              >
                {p.title}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
