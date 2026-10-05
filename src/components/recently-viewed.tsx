"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { History, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import { formatTomanCompact, toFa } from "@/lib/format";

const KEY = "appleplus-recent";
const MAX = 8;

export interface RecentItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  image?: string;
  brand?: string;
}

// Hook to record a recently-viewed product (call on quick-view open / card click)
export function useRecordRecent() {
  return React.useCallback((item: RecentItem) => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(KEY);
      const arr: RecentItem[] = raw ? JSON.parse(raw) : [];
      const filtered = arr.filter((x) => x.id !== item.id);
      filtered.unshift(item);
      const sliced = filtered.slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(sliced));
      window.dispatchEvent(new Event("recent-updated"));
    } catch {
      // ignore
    }
  }, []);
}

export function RecentlyViewed() {
  const [items, setItems] = React.useState<RecentItem[]>([]);
  const [open, setOpen] = React.useState(true);
  const addItem = useCart((s) => s.addItem);

  React.useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(KEY);
        const arr: RecentItem[] = raw ? JSON.parse(raw) : [];
        setItems(arr);
        if (arr.length > 0) setOpen(true);
      } catch {
        setItems([]);
      }
    };
    load();
    window.addEventListener("recent-updated", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("recent-updated", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  if (items.length === 0 || !open) return null;

  return (
    <section className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-black">
          <History className="size-5 text-primary" />
          دیده‌شده‌های اخیر
        </h2>
        <button
          onClick={() => setOpen(false)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" /> بستن
        </button>
      </div>
      <div className="ap-scroll flex gap-3 overflow-x-auto pb-2">
        <AnimatePresence>
          {items.map((it, i) => (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex w-40 shrink-0 cursor-pointer flex-col gap-2 rounded-xl border bg-card p-3 transition-shadow hover:shadow-md"
              onClick={() => {
                addItem({
                  id: it.id,
                  slug: it.slug,
                  name: it.name,
                  price: it.price,
                  image: it.image,
                });
              }}
            >
              <div className="relative aspect-square overflow-hidden rounded-lg bg-muted/40">
                {it.image && (
                  <Image
                    src={it.image}
                    alt={it.name}
                    fill
                    sizes="120px"
                    className="object-contain p-2"
                  />
                )}
              </div>
              <div className="line-clamp-2 text-xs font-bold leading-snug">
                {it.name}
              </div>
              <div className="text-sm font-black text-primary">
                {formatTomanCompact(it.price)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
