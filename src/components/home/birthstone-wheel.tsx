"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { BeadPreview } from "@/components/shared/bracelet-renderer";
import { faNum } from "@/lib/format";

export type BirthMonthLite = {
  id: string;
  slug: string;
  title: string;
  monthNo: number;
  zodiac: string;
  element: string;
  traits?: string | null;
  description?: string | null;
  stones: { slug: string; name: string; color: string; color2: string; chakra?: string | null }[];
};

const ZODIAC_NAMES = ["حمل", "ثور", "جوزا", "سرطان", "اسد", "سنبله", "میزان", "عقرب", "قوس", "جدی", "دلو", "حوت"];

const ZODIAC_GLYPH: Record<string, string> = {
  حمل: "♈",
  ثور: "♉",
  جوزا: "♊",
  سرطان: "♋",
  اسد: "♌",
  سنبله: "♍",
  میزان: "♎",
  عقرب: "♏",
  قوس: "♐",
  جدی: "♑",
  دلو: "♒",
  حوت: "♓",
};

const ZODIAC_DATES: Record<string, string> = {
  حمل: "۱ فروردین تا ۳۱ فروردین",
  ثور: "۱ اردیبهشت تا ۳۱ اردیبهشت",
  جوزا: "۱ خرداد تا ۳۱ خرداد",
  سرطان: "۱ تیر تا ۳۱ تیر",
  اسد: "۱ مرداد تا ۳۱ مرداد",
  سنبله: "۱ شهریور تا ۳۱ شهریور",
  میزان: "۱ مهر تا ۳۰ مهر",
  عقرب: "۱ آبان تا ۳۰ آبان",
  قوس: "۱ آذر تا ۳۰ آذر",
  جدی: "۱ دی تا ۲۹ دی",
  دلو: "۱ بهمن تا ۲۹ بهمن",
  حوت: "۱ اسفند تا ۲۹ اسفند",
};

function ZodiacWheel({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  const months = 12;
  const cx = 150;
  const cy = 150;
  const rOuter = 148;
  const rInner = 97;
  const seg = (Math.PI * 2) / months;
  const gap = 0.022;
  const r2 = (v: number) => Number(v.toFixed(2));
  const glyph = ZODIAC_GLYPH[ZODIAC_NAMES[active]] ?? "✦";

  return (
    <svg viewBox="0 0 300 300" className="h-auto w-full max-w-[380px]" role="img" aria-label="چرخ ماه‌های تولد">
      <defs>
        <linearGradient id="goldArc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--gold-hi)" }} />
          <stop offset="100%" style={{ stopColor: "var(--gold-lo)" }} />
        </linearGradient>
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={rOuter + 2}
        style={{ fill: "var(--card)", stroke: "color-mix(in srgb, var(--gold) 45%, transparent)" }}
        strokeWidth="1.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r={rOuter - 4}
        fill="none"
        style={{ stroke: "color-mix(in srgb, var(--gold) 25%, transparent)" }}
        strokeWidth="1"
      />

      {Array.from({ length: months }).map((_, i) => {
        const isActive = i === active;
        const a0 = i * seg - Math.PI / 2 + gap;
        const a1 = (i + 1) * seg - Math.PI / 2 - gap;
        const x0 = r2(cx + rOuter * Math.cos(a0));
        const y0 = r2(cy + rOuter * Math.sin(a0));
        const x1 = r2(cx + rOuter * Math.cos(a1));
        const y1 = r2(cy + rOuter * Math.sin(a1));
        const x2 = r2(cx + rInner * Math.cos(a1));
        const y2 = r2(cy + rInner * Math.sin(a1));
        const x3 = r2(cx + rInner * Math.cos(a0));
        const y3 = r2(cy + rInner * Math.sin(a0));
        const mid = (a0 + a1) / 2;
        const lx = r2(cx + ((rOuter + rInner) / 2) * Math.cos(mid));
        const ly = r2(cy + ((rOuter + rInner) / 2) * Math.sin(mid));
        return (
          <g key={i} onClick={() => onPick(i)} style={{ cursor: "pointer" }} className="outline-none">
            <path
              d={`M ${x0} ${y0} A ${rOuter} ${rOuter} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${rInner} ${rInner} 0 0 0 ${x3} ${y3} Z`}
              style={{
                fill: isActive ? "url(#goldArc)" : "var(--card)",
                stroke: isActive ? "color-mix(in srgb, var(--gold) 80%, transparent)" : "color-mix(in srgb, var(--border) 90%, transparent)",
                transition: "fill 0.35s ease, stroke 0.35s ease",
              }}
              strokeWidth={isActive ? 1.5 : 1}
            />
            <text
              x={lx}
              y={ly + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={isActive ? 15 : 12.5}
              fontWeight={isActive ? 900 : 600}
              style={{
                fill: isActive ? "var(--primary-foreground)" : "var(--muted-foreground)",
                transition: "all 0.3s ease",
                userSelect: "none",
              }}
            >
              {ZODIAC_NAMES[i]}
            </text>
          </g>
        );
      })}

      {/* center disc */}
      <circle
        cx={cx}
        cy={cy}
        r={rInner - 10}
        style={{ fill: "var(--primary)", stroke: "color-mix(in srgb, var(--gold) 40%, transparent)" }}
        strokeWidth="1.2"
      />
      <circle
        cx={cx}
        cy={cy}
        r={rInner - 22}
        fill="none"
        style={{ stroke: "color-mix(in srgb, var(--gold) 35%, transparent)" }}
        strokeWidth="1"
        strokeDasharray="3 4"
      />

      {/* zodiac glyph */}
      <AnimatePresence mode="wait">
        <motion.text
          key={glyph}
          x={cx}
          y={cy + 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="64"
          fontWeight="700"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fill: "var(--gold)",
            fontFamily: "'Segoe UI Symbol', 'Apple Symbols', 'Noto Sans Symbols', 'DejaVu Sans', sans-serif",
          }}
        >
          {glyph}
        </motion.text>
      </AnimatePresence>

      {/* tiny stars */}
      {[
        [cx - 40, cy - 34, 0.7],
        [cx + 42, cy - 26, 0.55],
        [cx + 30, cy + 42, 0.6],
        [cx - 34, cy + 38, 0.5],
      ].map(([sx, sy, so], i) => (
        <circle key={i} cx={sx} cy={sy} r={1.6} style={{ fill: "var(--gold)" }} opacity={so} />
      ))}
    </svg>
  );
}

export function BirthstoneWheel({ months }: { months: BirthMonthLite[] }) {
  const [active, setActive] = useState(8); // آذر
  const [paused, setPaused] = useState(false);
  const m = months[active];
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const t = setInterval(() => {
      if (!pausedRef.current && document.visibilityState === "visible") {
        setActive((a) => (a + 1) % 12);
      }
    }, 6000);
    return () => clearInterval(t);
  }, []);

  let traits: string[] = [];
  try {
    traits = m?.traits ? (JSON.parse(m.traits) as string[]) : [];
  } catch {
    traits = [];
  }

  return (
    <section
      className="dot-grid relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="سنگ ماه تولد"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* wheel — right side in RTL */}
          <div className="relative mx-auto w-full max-w-[380px]">
            <motion.div
              key={active}
              initial={{ opacity: 0, rotate: -6, scale: 0.97 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <ZodiacWheel active={active} onPick={setActive} />
            </motion.div>

            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="ماه قبلی"
                onClick={() => setActive((active + 11) % 12)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all hover:border-gold hover:text-gold"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="flex min-w-28 justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={m?.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="text-lg font-black text-foreground"
                  >
                    {m?.title}
                  </motion.span>
                </AnimatePresence>
              </div>
              <button
                type="button"
                aria-label="ماه بعدی"
                onClick={() => setActive((active + 1) % 12)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all hover:border-gold hover:text-gold"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* details — left side in RTL */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-bold text-metal-ink">
              <Sparkles className="h-3.5 w-3.5" />
              سنگ ماه تولد
            </span>
            <h2 className="mt-4 text-3xl font-black leading-snug text-foreground sm:text-4xl">
              سنگ ستاره‌ات را پیدا کن
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              ماه تولدت را انتخاب کن تا سنگ‌ها، خواص و ستاره‌ات را ببینی؛ هر ماه، سنگ‌های مخصوص خودش را دارد.
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={m?.slug}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-primary px-4 py-1.5 text-[13px] font-extrabold text-primary-foreground">
                    {m?.title}
                  </span>
                  <span className="rounded-full border border-border bg-card px-4 py-1.5 text-[12px] font-bold text-foreground/80">
                    برج {m?.zodiac} {ZODIAC_GLYPH[m?.zodiac ?? ""] ?? ""}
                  </span>
                  <span className="rounded-full border border-border bg-card px-4 py-1.5 text-[12px] font-bold text-foreground/80">
                    عنصر {m?.element}
                  </span>
                  <span className="text-[12px] font-semibold text-muted-foreground">
                    {ZODIAC_DATES[m?.zodiac ?? ""] ?? ""}
                  </span>
                </div>

                <p className="mt-4 min-h-14 text-sm leading-7 text-foreground/75">{m?.description}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {traits.map((t) => (
                    <span key={t} className="rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[12px] font-bold text-metal-ink">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {m?.stones.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/products?stone=${s.slug}`}
                      className="group flex flex-col items-center gap-1.5"
                      title={s.name}
                    >
                      <span className="rounded-full p-0.5 ring-1 ring-border transition-all group-hover:ring-2 group-hover:ring-gold">
                        <BeadPreview id={s.slug} name={s.name} color={s.color} color2={s.color2} size={52} />
                      </span>
                      <span className="text-[11px] font-bold text-foreground/75 transition-colors group-hover:text-primary">{s.name}</span>
                    </Link>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/birth-month/${m?.slug}`}
                    className="group flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[13px] font-extrabold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:gap-3 hover:shadow-xl"
                  >
                    سنگ‌های متولدین {m?.title}
                    <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </Link>
                  <span className="text-[12px] font-bold text-muted-foreground">
                    {faNum(m?.stones.length ?? 0)} سنگ مرتبط
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* quick month pills */}
            <div className="mt-7 flex flex-wrap gap-2">
              {months.map((mo, i) => (
                <button
                  key={mo.slug}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`rounded-full border px-3.5 py-2 text-[12px] font-bold transition-all ${
                    i === active
                      ? "border-gold bg-gold text-gold-foreground shadow-md shadow-gold/30"
                      : "border-border bg-card text-foreground/70 hover:border-gold/60 hover:text-gold"
                  }`}
                >
                  {mo.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
