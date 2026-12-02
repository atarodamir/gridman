"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/shared/section-heading";

export type QuickCat = {
  id: string;
  slug: string;
  title: string;
  image?: string | null;
  description?: string | null;
};

export function QuickCategories({ categories }: { categories: QuickCat[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
      <SectionHeading title="دسته‌های سریع" subtitle="سریع‌تر به آنچه می‌خواهی برس" href="/products" linkLabel="همه محصولات" />
      <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
        {categories.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href={`/products?category=${c.slug}`}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-border/60 bg-card p-3 pb-4 text-center stone-shadow transition-all hover:-translate-y-1 hover:border-gold/50 sm:p-4"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-cream-deep">
                { }
                <img
                  src={c.image ?? "/images/cat-tumble.png"}
                  alt={c.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="text-[13px] font-extrabold leading-none text-foreground transition-colors group-hover:text-primary sm:text-sm">
                {c.title}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
