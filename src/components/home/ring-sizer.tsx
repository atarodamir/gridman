"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { faNum } from "@/lib/format";

export function RingSizer({ onSize }: { onSize?: (size: number) => void }) {
  const [size, setSize] = useState(17);
  const change = (delta: number) => {
    const next = Math.min(22, Math.max(14, size + delta));
    setSize(next);
    onSize?.(next);
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-border/60 bg-card p-6 stone-shadow">
      <h3 className="text-center text-base font-extrabold text-foreground">سایز انگشترت رو همینجا پیدا کن</h3>
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
          <circle cx="60" cy="60" r="44" fill="none" stroke="#d8d0bc" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke="#0e3f37"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${((size - 14) / 8) * 276} 276`}
            transform="rotate(-90 60 60)"
            style={{ transition: "stroke-dasharray 0.3s ease" }}
          />
        </svg>
        <div
          className="relative rounded-full bg-cream shadow-inner"
          style={{ width: `${40 + (size - 14) * 3}px`, height: `${40 + (size - 14) * 3}px`, transition: "all 0.3s ease" }}
        />
      </div>

      <div className="flex w-full items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => change(-1)}
          aria-label="کوچک‌تر"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black font-num text-primary">{faNum(size)}</span>
          <span className="text-[11px] text-muted-foreground">قطر داخلی {faNum(size)} میلی‌متر</span>
        </div>
        <button
          type="button"
          onClick={() => change(1)}
          aria-label="بزرگ‌تر"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary/40 hover:bg-accent"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <p className="rounded-2xl bg-cream-deep px-4 py-2.5 text-center text-[12px] leading-5 text-muted-foreground">
        یک رینگ فعلی‌ات را روی خط‌کش بگذار؛ قطر داخلی میلی‌متری، سایز توست.
        <br />
        اندازه دقیق نیست؟ <span className="font-bold text-primary">با کارت بانکی هم می‌توانی تنظیمش کنی.</span>
      </p>
    </div>
  );
}
