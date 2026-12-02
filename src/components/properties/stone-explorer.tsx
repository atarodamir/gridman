"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Gem, Search, SearchX, ShoppingBag } from "lucide-react";

export type StoneExplorerItem = {
  id: string;
  slug: string;
  name: string;
  color: string;
  color2: string;
  chakra: string | null;
  description: string | null;
  birthMonths: { slug: string; title: string }[];
};

/** جستجوی زنده بین سنگ‌ها بر اساس نام + گرید کارت سنگ‌ها */
export function StoneExplorer({ stones }: { stones: StoneExplorerItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return stones;
    return stones.filter((s) => s.name.includes(q));
  }, [query, stones]);

  return (
    <div>
      {/* سرچ‌باکس */}
      <div className="mx-auto max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="نام سنگ را بنویس؛ مثلاً آمیتیست..."
            aria-label="جستجوی سنگ"
            className="h-12 w-full rounded-full border border-border/60 bg-card pe-4 ps-11 text-[13.5px] font-semibold text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground/70 focus:border-gold/50 focus:ring-[3px] focus:ring-gold/20"
          />
        </div>
        <p className="mt-2.5 text-center text-[12px] text-muted-foreground">
          {filtered.length === stones.length
            ? `همه سنگ‌های گالری`
            : `${filtered.length} سنگ با این نام پیدا شد`}
        </p>
      </div>

      {/* گرید سنگ‌ها */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s, i) => (
            <motion.article
              key={s.id}
              layout
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.04, 0.25), ease: [0.22, 1, 0.36, 1] }}
              className="group flex h-full flex-col items-center gap-3 rounded-3xl border border-border/60 bg-card p-6 text-center stone-shadow hover-lift"
            >
              <span
                aria-hidden
                className="h-20 w-20 rounded-full shadow-inner ring-4 ring-cream-deep transition-transform duration-500 group-hover:scale-110"
                style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
              />
              <div className="flex flex-col items-center gap-1.5">
                <h3 className="text-[16px] font-black text-foreground transition-colors group-hover:text-primary">{s.name}</h3>
                {s.chakra && (
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-bold text-metal-ink">
                    {s.chakra}
                  </span>
                )}
              </div>
              {s.description && (
                <p className="line-clamp-2 text-[12.5px] leading-6 text-muted-foreground">{s.description}</p>
              )}

              {s.birthMonths.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {s.birthMonths.map((m) => (
                    <Link
                      key={m.slug}
                      href={`/birth-month/${m.slug}`}
                      className="rounded-full border border-primary/30 bg-accent px-2.5 py-1 text-[10.5px] font-bold text-primary transition-colors hover:bg-accent/70"
                    >
                      ماه {m.title}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                href={`/products?stone=${s.slug}`}
                className="mt-auto flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[12px] font-extrabold text-primary-foreground shadow-md transition-all hover:gap-3 hover:shadow-lg"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                محصولات این سنگ
              </Link>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-3xl border border-border/60 bg-card p-12 text-center stone-shadow">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream-deep text-muted-foreground">
            <SearchX className="h-6 w-6" />
          </span>
          <p className="text-sm font-bold text-foreground">سنگی با این نام پیدا نشد</p>
          <p className="text-[12.5px] text-muted-foreground">
            املای نام سنگ را بررسی کن یا از ابر خواص بالای صفحه انتخاب کن.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-1 flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-[12px] font-bold text-primary transition-colors hover:border-primary/40"
          >
            <Gem className="h-3.5 w-3.5" />
            نمایش همه سنگ‌ها
          </button>
        </div>
      )}
    </div>
  );
}
