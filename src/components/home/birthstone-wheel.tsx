"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Gem, Sparkles } from "lucide-react";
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
  stones: { slug: string; name: string; color: string; color2: string; chakra?: string }[];
};

const ZODIAC_COLORS = ["#7c3aed", "#e11d48", "#ea580c", "#ca8a04", "#16a34a", "#0d9488", "#0284c7", "#6366f1", "#9333ea", "#dc2626", "#059669", "#f59e0b"];

function ZodiacWheel({ active }: { active: number }) {
  const months = 12;
  const cx = 150;
  const cy = 150;
  const rOuter = 148;
  const rInner = 100;
  const seg = (Math.PI * 2) / months;
  const gap = 0.035;
  const r2 = (v: number) => Number(v.toFixed(2));

  return (
    <svg viewBox="0 0 300 300" className="h-auto w-full max-w-[340px]" dir="ltr">
      <circle cx={cx} cy={cy} r={rOuter + 2} fill="none" stroke="rgba(200,162,94,0.35)" strokeWidth="1.5" />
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
          <g key={i}>
            <path
              d={`M ${x0} ${y0} A ${rOuter} ${rOuter} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${rInner} ${rInner} 0 0 0 ${x3} ${y3} Z`}
              fill={isActive ? ZODIAC_COLORS[i] : "rgba(255,255,255,0.06)"}
              stroke="rgba(200,162,94,0.4)"
              strokeWidth="1"
              style={{ transition: "fill 0.3s ease" }}
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={isActive ? "13" : "11"}
              fontWeight={isActive ? 800 : 600}
              fill={isActive ? "#fff" : "rgba(247,244,238,0.75)"}
              style={{ transition: "all 0.3s ease" }}
            >
              {faNum(i + 1)}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={rInner - 8} fill="#0b332d" stroke="rgba(200,162,94,0.3)" strokeWidth="1" />
      {/* gem in center */}
      <g transform={`translate(${cx} ${cy})`} opacity="0.9">
        <path
          d="M -26 -10 L -13 -26 L 13 -26 L 26 -10 L 0 30 Z"
          fill="url(#zodiacGem)"
          stroke="#e5c98a"
          strokeWidth="1.4"
        />
        <path d="M -26 -10 L 26 -10 M -13 -26 L -6 -10 L 0 30 M 13 -26 L 6 -10 L 0 30 M -6 -10 L 6 -10" stroke="rgba(11,51,45,0.35)" strokeWidth="1" fill="none" />
        <defs>
          <linearGradient id="zodiacGem" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={ZODIAC_COLORS[active]} />
            <stop offset="100%" stopColor={ZODIAC_COLORS[(active + 6) % 12]} />
          </linearGradient>
        </defs>
      </g>
    </svg>
  );
}

export function BirthstoneWheel({ months }: { months: BirthMonthLite[] }) {
  const [active, setActive] = useState(8); // آذر
  const m = months[active];
  const traits: string[] = m?.traits ? JSON.parse(m.traits) : [];

  return (
    <section className="relative overflow-hidden emerald-surface grain">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-6 lg:py-20">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
            <Gem className="h-3.5 w-3.5" />
            سنگ ماه تولد
          </span>
          <h2 className="mt-4 text-2xl font-black text-cream sm:text-3xl">سنگ ستاره‌ات را پیدا کن</h2>
          <p className="mt-2 text-sm text-cream/65">ماه تولدت را انتخاب کن تا سنگ‌ها، خواص و رنگ ستاره‌ات را ببینی.</p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2">
          {/* wheel */}
          <div className="relative order-2 mx-auto w-full max-w-[340px] lg:order-1">
            <motion.div
              key={active}
              initial={{ opacity: 0, rotate: -8, scale: 0.95 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <ZodiacWheel active={active} />
            </motion.div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="ماه قبلی"
                onClick={() => setActive((active + 11) % 12)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-gold hover:text-gold"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="flex min-w-24 justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={m?.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="text-lg font-black text-cream"
                  >
                    {m?.title}
                  </motion.span>
                </AnimatePresence>
              </div>
              <button
                type="button"
                aria-label="ماه بعدی"
                onClick={() => setActive((active + 1) % 12)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-gold hover:text-gold"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* month details */}
          <div className="order-1 lg:order-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={m?.slug}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-cream/12 bg-emerald-deep/60 p-6 backdrop-blur sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-2xl font-black text-gold">{m?.title}</h3>
                  <div className="flex items-center gap-2 text-[12px] font-bold">
                    <span className="rounded-full border border-cream/20 px-3 py-1.5 text-cream/80">برج {m?.zodiac}</span>
                    <span className="rounded-full border border-cream/20 px-3 py-1.5 text-cream/80">عنصر {m?.element}</span>
                  </div>
                </div>
                <p className="mt-4 min-h-16 text-sm leading-7 text-cream/75">{m?.description}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {traits.map((t) => (
                    <span key={t} className="rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-[12px] font-bold text-gold">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-stretch gap-3">
                  {m?.stones.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/products?stone=${s.slug}`}
                      className="group flex items-center gap-3 rounded-2xl border border-cream/15 bg-cream/5 p-3 pl-5 transition-all hover:border-gold/50"
                    >
                      <span
                        className="h-11 w-11 rounded-full shadow-inner"
                        style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
                      />
                      <span className="flex flex-col">
                        <span className="text-sm font-extrabold text-cream">{s.name}</span>
                        <span className="text-[11px] text-cream/55">{s.chakra}</span>
                      </span>
                    </Link>
                  ))}
                  <Link
                    href={`/birth-month/${m?.slug}`}
                    className="group ml-auto flex items-center gap-2 self-center rounded-full bg-gold px-5 py-3 text-[13px] font-extrabold text-gold-foreground shadow-lg transition-all hover:gap-3"
                  >
                    <Sparkles className="h-4 w-4" />
                    سنگ‌های {m?.title}
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* month buttons */}
            <div className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
              {months.map((mo, i) => (
                <button
                  key={mo.slug}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`rounded-full border px-3.5 py-2 text-[12px] font-bold transition-all ${
                    i === active
                      ? "border-gold bg-gold text-gold-foreground shadow-lg"
                      : "border-cream/20 text-cream/75 hover:border-gold/60 hover:text-gold"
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
