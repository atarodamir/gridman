"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Camera, Gamepad2, Battery, Wallet, Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Need = "photography" | "gaming" | "battery" | "budget";

const NEEDS: { id: Need; label: string; icon: React.ElementType; desc: string }[] = [
  { id: "photography", label: "عکاسی حرفه‌ای", icon: Camera, desc: "دوربین قدرتمند" },
  { id: "gaming", label: "بازی سنگین", icon: Gamepad2, desc: "تراشه پرچم‌دار" },
  { id: "battery", label: "باتری طولانی", icon: Battery, desc: "شارژدهی عالی" },
  { id: "budget", label: "بودجه اقتصادی", icon: Wallet, desc: "زیر ۲۰ میلیون" },
];

interface ProductLite {
  id: string;
  name: string;
  slug: string;
  images: string;
  brand?: { name: string } | null;
  price: number;
  discountPrice?: number;
  reason: string;
  specs: { key: string; value: string }[];
}

// Pre-built recommendations matched to needs (in a real app: LLM-powered query)
const RECS: Record<Need, ProductLite[]> = {
  photography: [
    {
      id: "1",
      name: "سامسونگ گلکسی S25 اولترا",
      slug: "samsung-galaxy-s25-ultra-512",
      images: '["/products/galaxy-s25-ultra.png"]',
      brand: { name: "Samsung" },
      price: 4257000000,
      discountPrice: 4044000000,
      reason: "دوربین ۲۰۰ مگاپیکسلی با AI ProVisual Engine و زوم اپتیکال ۵ برابری.",
      specs: [
        { key: "دوربین اصلی", value: "۲۰۰ مگاپیکسل" },
        { key: "زوم اپتیکال", value: "۵ برابر پریسکوپ" },
        { key: "فیلم‌برداری", value: "8K@30fps" },
      ],
    },
    {
      id: "2",
      name: "آیفون ۱۶ پرو",
      slug: "iphone-16-pro-256",
      images: '["/products/iphone-16-pro.png"]',
      brand: { name: "Apple" },
      price: 3297000000,
      discountPrice: 3132000000,
      reason: "دوربین ۴۸ مگاپیکسلی با لرزش‌گیر سنسور و کیفیت رنگ فوق‌العاده اپل.",
      specs: [
        { key: "دوربین اصلی", value: "۴۸ مگاپیکسل" },
        { key: "لرزش‌گیر", value: "Sensor-shift OIS" },
        { key: "فیلم", value: "4K Dolby Vision@120fps" },
      ],
    },
  ],
  gaming: [
    {
      id: "1",
      name: "آیفون ۱۶ پرو",
      slug: "iphone-16-pro-256",
      images: '["/products/iphone-16-pro.png"]',
      brand: { name: "Apple" },
      price: 3297000000,
      discountPrice: 3132000000,
      reason: "تراشه A18 Pro ۳ نانومتری با GPU ۶ هسته‌ای — بهترین عملکرد بازی.",
      specs: [
        { key: "تراشه", value: "A18 Pro" },
        { key: "GPU", value: "۶ هسته‌ای" },
        { key: "ریفرش‌ریت", value: "۱۲۰Hz" },
      ],
    },
    {
      id: "2",
      name: "سامسونگ گلکسی S25 اولترا",
      slug: "samsung-galaxy-s25-ultra-512",
      images: '["/products/galaxy-s25-ultra.png"]',
      brand: { name: "Samsung" },
      price: 4257000000,
      discountPrice: 4044000000,
      reason: "Snapdragon 8 Elite + ۱۲ گیگابایت رم + خنک‌سازی پیشرفته.",
      specs: [
        { key: "تراشه", value: "Snapdragon 8 Elite" },
        { key: "رم", value: "۱۲ گیگابایت" },
        { key: "ریفرش‌ریت", value: "۱۲۰Hz" },
      ],
    },
  ],
  battery: [
    {
      id: "1",
      name: "سامسونگ گلکسی S25 اولترا",
      slug: "samsung-galaxy-s25-ultra-512",
      images: '["/products/galaxy-s25-ultra.png"]',
      brand: { name: "Samsung" },
      price: 4257000000,
      discountPrice: 4044000000,
      reason: "باتری ۵۰۰۰ میلی‌آمپر با شارژ سریع ۴۵ واتی.",
      specs: [
        { key: "باتری", value: "۵۰۰۰ mAh" },
        { key: "شارژ", value: "۴۵ وات سیمی" },
        { key: "شارژ بی‌سیم", value: "۱۵ وات" },
      ],
    },
    {
      id: "2",
      name: "شیائومی ردمی نوت ۱۴ پرو",
      slug: "xiaomi-redmi-note-14-pro-256",
      images: '["/products/redmi-note-14-pro.png"]',
      brand: { name: "Xiaomi" },
      price: 990000000,
      discountPrice: 920000000,
      reason: "باتری ۵۵۰۰ میلی‌آمپر با شارژ سریع ۶۷ واتی — نهایت اقتصادی.",
      specs: [
        { key: "باتری", value: "۵۵۰۰ mAh" },
        { key: "شارژ", value: "۶۷ وات" },
        { key: "زمان شارژ کامل", value: "۴۵ دقیقه" },
      ],
    },
  ],
  budget: [
    {
      id: "1",
      name: "شیائومی ردمی نوت ۱۴ پرو",
      slug: "xiaomi-redmi-note-14-pro-256",
      images: '["/products/redmi-note-14-pro.png"]',
      brand: { name: "Xiaomi" },
      price: 990000000,
      discountPrice: 920000000,
      reason: "نمایشگر AMOLED ۱۲۰Hz و دوربین ۲۰۰ مگاپیکسلی زیر ۲۰ میلیون تومان.",
      specs: [
        { key: "صفحه", value: "AMOLED ۶.۶۷\"" },
        { key: "ریفرش‌ریت", value: "۱۲۰Hz" },
        { key: "دوربین", value: "۲۰۰ مگاپیکسل" },
      ],
    },
    {
      id: "2",
      name: "سامسونگ گلکسی A55",
      slug: "samsung-galaxy-a55-128",
      images: '["/products/galaxy-s25.png"]',
      brand: { name: "Samsung" },
      price: 1200000000,
      reason: "گلس سبک، IP67 و آپدیت ۵ ساله سامسونگ.",
      specs: [
        { key: "صفحه", value: "Super AMOLED" },
        { key: "ضدآب", value: "IP67" },
        { key: "آپدیت", value: "۵ سال" },
      ],
    },
  ],
};

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

export function Recommender() {
  const [need, setNeed] = React.useState<Need>("photography");
  const recs = RECS[need];

  return (
    <div>
      {/* Need selector */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {NEEDS.map((n) => {
          const active = need === n.id;
          return (
            <button
              key={n.id}
              onClick={() => setNeed(n.id)}
              className={`group relative flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-all ${
                active
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border bg-card hover:border-primary/40 hover:shadow-sm"
              }`}
            >
              <div
                className={`flex size-12 items-center justify-center rounded-full transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground group-hover:bg-primary/10 group-hover:text-primary"
                }`}
              >
                <n.icon className="size-6" />
              </div>
              <div>
                <div className="text-sm font-bold">{n.label}</div>
                <div className="text-[10px] text-muted-foreground">{n.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        {recs.map((r, i) => {
          const img = parseImg(r.images);
          const isTop = i === 0;
          return (
            <motion.div
              key={r.id + i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
              layout
            >
              <Card
                className={`h-full overflow-hidden ${
                  isTop ? "border-primary/40 ring-2 ring-primary/20" : ""
                }`}
              >
                <div className="flex items-stretch">
                  <div className="relative aspect-square w-32 shrink-0 overflow-hidden bg-gradient-to-br from-muted/40 to-muted/10">
                    <Image
                      src={img}
                      alt={r.name}
                      fill
                      sizes="128px"
                      className="object-contain p-3"
                    />
                    {isTop && (
                      <Badge className="absolute right-2 top-2 bg-accent text-accent-foreground">
                        <Sparkles className="size-3" /> منتخب
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    {r.brand && (
                      <Badge variant="secondary" className="self-start text-[10px]">
                        {r.brand.name}
                      </Badge>
                    )}
                    <h3 className="text-sm font-black leading-snug">{r.name}</h3>
                    <p className="line-clamp-2 text-[11px] leading-5 text-muted-foreground">
                      {r.reason}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {r.specs.map((s) => (
                        <li
                          key={s.key}
                          className="rounded-md border border-border/60 bg-background px-1.5 py-0.5 text-[9px]"
                        >
                          <span className="text-muted-foreground">{s.key}:</span>{" "}
                          <span className="font-bold">{s.value}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      size="sm"
                      asChild
                      className="mt-auto self-start rounded-full bg-primary text-primary-foreground"
                    >
                      <a href="#products">
                        <ArrowLeft className="size-3.5" />
                        مشاهده محصول
                      </a>
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
