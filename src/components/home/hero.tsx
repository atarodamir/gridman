"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BeadPreview } from "@/components/shared/bracelet-renderer";

export type HeroStone = { slug: string; name: string; color: string; color2: string };

const TRUST = [
  "با سنگ‌های ۱۰۰٪ اصل",
  "قیمت لحظه‌ای هنگام ساخت",
  "شخصی‌سازی‌شده، مهره‌به‌مهره",
  "ارسال به سراسر ایران",
];

const POSITIONS = 12; // positions on the wheel (10 beads + 2 dashed)
const SET_SIZE = 10;

export function Hero({ stones = [] }: { stones?: HeroStone[] }) {
  const sets = useMemo(() => {
    const out: HeroStone[][] = [];
    for (let i = 0; i < stones.length; i += SET_SIZE) out.push(stones.slice(i, i + SET_SIZE));
    return out.length ? out : [[]];
  }, [stones]);
  const [setIdx, setSetIdx] = useState(0);
  const beads = sets[Math.min(setIdx, sets.length - 1)] ?? [];

  // positions: skip a couple of slots for the dashed "empty" look like reference site
  const filledSlots = useMemo(() => {
    const slots: number[] = [];
    for (let i = 0; i < POSITIONS; i++) slots.push(i);
    return slots.filter((s) => s !== 4 && s !== 9); // two dashed placeholders
  }, []);

  return (
    <section className="relative overflow-hidden" aria-label="معرفی گالری سنگ آرا">
      {/* soft background flourishes */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-96 rounded-full bg-accent/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 lg:grid-cols-2 lg:gap-6 lg:px-6 lg:pb-24 lg:pt-14">
        {/* ---------- copy (right side in RTL) ---------- */}
        <div className="relative z-10 order-2 min-w-0 text-center lg:order-1 lg:text-right">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-[13px] font-black text-gold-foreground shadow-md shadow-gold/30"
          >
            <Sparkles className="h-4 w-4" />
            برای اولین بار در ایران
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-[36px] font-black leading-[1.3] text-foreground sm:text-5xl lg:text-[58px] lg:leading-[1.25]"
          >
            مهره به مهره،
            <br />
            <span className="relative inline-block">
              <span aria-hidden className="absolute -inset-x-2 inset-y-1.5 -rotate-1 rounded-md bg-gold-soft/70" />
              <span className="relative">مال خودت.</span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-lg text-[15px] leading-8 text-foreground/70 lg:mx-0"
          >
            از بین سنگ‌های اصل گالری انتخاب کن؛ یا زیورآلاتت را خودت مهره‌به‌مهره بچین و قیمتش را همین لحظه ببین.
            ما با دست می‌سازیم، با شناسنامه سنگ برات می‌فرستیم.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          >
            <Link
              href="/bracelet-builder"
              className="group flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/30 active:scale-95"
            >
              ساخت دستبند
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
            <Link
              href="/products"
              className="flex items-center gap-2 rounded-full border border-border bg-card px-8 py-3.5 text-sm font-extrabold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent/60 hover:text-primary"
            >
              خرید محصولات آماده
            </Link>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.42 }}
            className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-x-4 gap-y-2.5 lg:mx-0"
          >
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[12.5px] font-semibold text-foreground/75">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* ---------- stone wheel (left side in RTL) ---------- */}
        <div className="order-1 min-w-0 lg:order-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[500px]"
          >
            <div className="relative aspect-square">
              {/* halo */}
              <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.9),rgba(227,195,126,0.16)_58%,transparent_72%)]" />

              {/* rotating orbit */}
              <div className="animate-orbit-wheel group absolute inset-0 orbit-hover">
                {/* dashed placeholders */}
                {[4, 9].map((slot) => {
                  const a = (slot / POSITIONS) * Math.PI * 2 - Math.PI / 2;
                  const x = (50 + 42 * Math.cos(a)).toFixed(3);
                  const y = (50 + 42 * Math.sin(a)).toFixed(3);
                  return (
                    <div
                      key={slot}
                      className="absolute flex h-[13%] w-[13%] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                      style={{ left: `${x}%`, top: `${y}%` }}
                    >
                      <div className="animate-orbit-wheel-rev h-full w-full">
                        <div className="h-full w-full animate-pulse rounded-full border-2 border-dashed border-primary/25" />
                      </div>
                    </div>
                  );
                })}

                {/* beads */}
                <AnimatePresence>
                  {beads.map((s, i) => {
                    const slot = filledSlots[i % filledSlots.length];
                    const a = (slot / POSITIONS) * Math.PI * 2 - Math.PI / 2;
                    const x = (50 + 42 * Math.cos(a)).toFixed(3);
                    const y = (50 + 42 * Math.sin(a)).toFixed(3);
                    return (
                      <div
                        key={s.slug}
                        className="absolute flex h-[13.5%] w-[13.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                        style={{ left: `${x}%`, top: `${y}%` }}
                      >
                        <div className="animate-orbit-wheel-rev h-full w-full">
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0 }}
                            transition={{ delay: i * 0.05, type: "spring", stiffness: 260, damping: 20 }}
                            className="h-full w-full"
                          >
                            <div
                              className="animate-float-bead h-full w-full cursor-pointer transition-transform duration-300 hover:scale-125"
                              style={{ animationDelay: `${i * 0.7}s` }}
                              title={s.name}
                            >
                              <span className="group relative block h-full w-full drop-shadow-md">
                                <BeadPreview id={s.slug} name={s.name} color={s.color} color2={s.color2} size={72} />
                                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2.5 py-1 text-[10px] font-bold text-cream opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                                  {s.name}
                                </span>
                              </span>
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* sparkles */}
              <SparkleDot className="right-[8%] top-[14%] h-3 w-3" delay="0s" />
              <SparkleDot className="left-[12%] top-[30%] h-2 w-2" delay="1.2s" />
              <SparkleDot className="bottom-[16%] right-[18%] h-2.5 w-2.5" delay="2s" />
              <SparkleDot className="bottom-[26%] left-[6%] h-2 w-2" delay="0.6s" />

              {/* center medallion */}
              <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                <div className="animate-spin-slower absolute -inset-3 rounded-full border-2 border-dashed border-gold/50" />
                <div className="stone-shadow relative flex h-36 w-36 flex-col items-center justify-center rounded-full bg-card text-center sm:h-40 sm:w-40">
                  <p className="text-lg font-black text-primary sm:text-xl">دستبند تو</p>
                  <p className="mt-1.5 px-4 text-[11px] leading-5 text-muted-foreground">سنگ‌هایش رو خودت می‌چینی</p>
                  <p className="mt-1 text-[11px] font-extrabold text-gold">{stones.length} نوع سنگ اصل</p>
                </div>
              </div>
            </div>

            {/* set switcher */}
            <div className="mt-5 flex items-center justify-center gap-3">
              {sets.map((set, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSetIdx(i)}
                  aria-label={`مجموعه سنگ ${i + 1}`}
                  aria-pressed={i === setIdx}
                  className={`relative h-11 w-11 rounded-full transition-all duration-300 ${
                    i === setIdx ? "scale-110 shadow-lg ring-2 ring-gold ring-offset-2 ring-offset-background" : "opacity-70 ring-1 ring-border hover:scale-105 hover:opacity-100"
                  }`}
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${set[0]?.color ?? "#ccc"}, ${set[0]?.color2 ?? "#999"})`,
                  }}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function SparkleDot({ className, delay }: { className?: string; delay?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: [0.2, 1, 0.2] }}
      transition={{ duration: 3, repeat: Infinity, delay: Number(delay ?? 0), ease: "easeInOut" }}
      className={`pointer-events-none absolute ${className ?? ""}`}
    >
      <svg viewBox="0 0 24 24" className="h-full w-full text-gold" fill="currentColor" aria-hidden>
        <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" />
      </svg>
    </motion.span>
  );
}
