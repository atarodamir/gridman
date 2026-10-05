"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, GitCompareArrows, Check, Minus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/lib/cart-store";
import { formatToman, toFa } from "@/lib/format";
import { toast } from "sonner";

export interface CompareProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: { name: string } | null;
  price: number;
  discountPrice?: number;
  images: string;
  specs: string;
  warrantyMonths: number;
  stock: number;
  ratingAvg: number;
  ratingCount: number;
  condition: string;
}

interface CompareStore {
  ids: string[];
  products: Record<string, CompareProduct>;
  add: (p: CompareProduct) => boolean;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
}

const MAX_COMPARE = 3;

// Module-level store (singleton, no zustand to keep deps minimal; uses Map + listeners)
const listeners = new Set<() => void>();
const state: CompareStore = {
  ids: [],
  products: {},
  add(p) {
    if (state.products[p.id]) return false;
    if (state.ids.length >= MAX_COMPARE) return false;
    state.ids.push(p.id);
    state.products[p.id] = p;
    return true;
  },
  remove(id) {
    state.ids = state.ids.filter((x) => x !== id);
    delete state.products[id];
  },
  clear() {
    state.ids = [];
    Object.keys(state.products).forEach((k) => delete state.products[k]);
  },
  has(id) {
    return !!state.products[id];
  },
};

function useCompare() {
  const [, force] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    listeners.add(force);
    return () => {
      listeners.delete(force);
    };
  }, []);
  const notify = () => listeners.forEach((l) => l());
  return {
    ids: state.ids,
    products: state.ids.map((id) => state.products[id]),
    add: (p: CompareProduct) => {
      const ok = state.add(p);
      notify();
      return ok;
    },
    remove: (id: string) => {
      state.remove(id);
      notify();
    },
    clear: () => {
      state.clear();
      notify();
    },
    has: (id: string) => state.has(id),
    count: state.ids.length,
    max: MAX_COMPARE,
  };
}

// Parse specs JSON to a key->value map
function parseSpecs(s: string): Record<string, string> {
  try {
    const obj = JSON.parse(s);
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function parseImages(s: string): string[] {
  try {
    const arr = JSON.parse(s);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

// Floating compare bar shown when >=1 product selected
export function CompareBar() {
  const { products, remove, clear, count } = useCompare();
  const [open, setOpen] = React.useState(false);

  if (count === 0) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-primary/40 bg-card/95 p-2 pl-4 shadow-2xl backdrop-blur ap-glass"
        >
          <GitCompareArrows className="size-5 text-primary" />
          <span className="text-sm font-bold">
            مقایسه ({toFa(count)})
          </span>
          <div className="flex -space-x-2">
            {products.map((p) => {
              const img = parseImages(p.images)[0] || "/logo.svg";
              return (
                <div
                  key={p.id}
                  className="relative size-9 overflow-hidden rounded-full border-2 border-card bg-muted/40"
                >
                  <Image
                    src={img}
                    alt={p.name}
                    fill
                    sizes="36px"
                    className="object-contain p-0.5"
                  />
                </div>
              );
            })}
          </div>
          <Button
            size="sm"
            onClick={() => setOpen(true)}
            disabled={count < 2}
            className="rounded-full bg-primary text-primary-foreground"
          >
            مقایسه
          </Button>
          {count < 2 && (
            <span className="text-[10px] text-muted-foreground">
              حداقل ۲ مورد
            </span>
          )}
          <Button
            size="icon"
            variant="ghost"
            className="size-8 rounded-full"
            onClick={clear}
            aria-label="پاک کردن"
          >
            <X className="size-4" />
          </Button>
        </motion.div>
      </AnimatePresence>

      <CompareDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function CompareDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { products, remove, clear } = useCompare();
  const addItem = useCart((s) => s.addItem);

  // Merge all spec keys across selected products (preserve order of first product)
  const specKeys: string[] = [];
  const specMaps = products.map((p) => parseSpecs(p.specs));
  specMaps.forEach((m) => {
    Object.keys(m).forEach((k) => {
      if (!specKeys.includes(k)) specKeys.push(k);
    });
  });

  if (products.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl overflow-hidden p-0">
        <DialogHeader className="border-b p-5">
          <DialogTitle className="flex items-center gap-2 text-right">
            <GitCompareArrows className="size-5 text-primary" />
            مقایسه محصولات
          </DialogTitle>
          <DialogDescription className="text-right">
            مقایسه {toFa(products.length)} محصول — مشخصات فنی، قیمت و گارانتی
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="ap-scroll max-h-[70vh]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" dir="rtl">
              <thead className="sticky top-0 z-10 bg-card">
                <tr className="border-b border-border">
                  <th className="w-40 p-3 text-right text-xs font-bold text-muted-foreground">
                    مشخصه
                  </th>
                  {products.map((p) => {
                    const img = parseImages(p.images)[0] || "/logo.svg";
                    return (
                      <th key={p.id} className="border-r border-border p-3 align-top">
                        <div className="flex flex-col items-center gap-2 text-center">
                          <div className="relative mb-1 size-24 overflow-hidden rounded-xl bg-muted/40">
                            <Image
                              src={img}
                              alt={p.name}
                              fill
                              sizes="96px"
                              className="object-contain p-1.5"
                            />
                          </div>
                          <div className="text-xs font-bold leading-snug">
                            {p.name}
                          </div>
                          {p.brand && (
                            <Badge variant="secondary" className="text-[10px]">
                              {p.brand.name}
                            </Badge>
                          )}
                          <div className="flex items-center gap-1 text-[11px]">
                            <span className="text-amber-500">★</span>
                            {toFa(p.ratingAvg.toFixed(1))}
                            <span className="text-muted-foreground">
                              ({toFa(p.ratingCount)})
                            </span>
                          </div>
                          <button
                            onClick={() => remove(p.id)}
                            className="flex items-center gap-1 text-[10px] text-rose-500 hover:underline"
                          >
                            <X className="size-3" /> حذف
                          </button>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {/* Price row */}
                <tr className="border-b border-border bg-primary/5">
                  <td className="p-3 font-bold">قیمت</td>
                  {products.map((p) => (
                    <td key={p.id} className="border-r border-border p-3 text-center">
                      <div className="font-black text-primary">
                        {formatToman(p.discountPrice ?? p.price)}
                      </div>
                      {p.discountPrice && (
                        <div className="text-[10px] text-muted-foreground line-through">
                          {formatToman(p.price)}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
                {/* Stock */}
                <tr className="border-b border-border">
                  <td className="p-3 font-bold">موجودی</td>
                  {products.map((p) => (
                    <td key={p.id} className="border-r border-border p-3 text-center">
                      {p.stock > 0 ? (
                        <Badge variant="secondary" className="text-emerald-600">
                          موجود ({toFa(p.stock)})
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-rose-600">
                          ناموجود
                        </Badge>
                      )}
                    </td>
                  ))}
                </tr>
                {/* Warranty */}
                <tr className="border-b border-border">
                  <td className="p-3 font-bold">گارانتی</td>
                  {products.map((p) => (
                    <td key={p.id} className="border-r border-border p-3 text-center">
                      {toFa(p.warrantyMonths)} ماهه
                    </td>
                  ))}
                </tr>
                {/* Condition */}
                <tr className="border-b border-border">
                  <td className="p-3 font-bold">وضعیت</td>
                  {products.map((p) => (
                    <td key={p.id} className="border-r border-border p-3 text-center">
                      {p.condition === "new"
                        ? "نو"
                        : p.condition === "used"
                        ? "دست‌دوم"
                        : " refurbish"}
                    </td>
                  ))}
                </tr>
                {/* Spec rows */}
                {specKeys.map((key, idx) => (
                  <tr
                    key={key}
                    className={`border-b border-border ${idx % 2 === 0 ? "bg-muted/20" : ""}`}
                  >
                    <td className="p-3 font-bold text-muted-foreground">{key}</td>
                    {products.map((p, i) => {
                      const val = specMaps[i]?.[key];
                      return (
                        <td key={p.id} className="border-r border-border p-3 text-center text-sm">
                          {val ? (
                            <span className="flex items-center justify-center gap-1.5">
                              <Check className="size-3.5 text-emerald-500" />
                              {val}
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-1 text-muted-foreground/60">
                              <Minus className="size-3.5" />—
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {/* Action row */}
                <tr>
                  <td className="p-3 font-bold">اقدام</td>
                  {products.map((p) => (
                    <td key={p.id} className="border-r border-border p-3 text-center">
                      <Button
                        size="sm"
                        className="w-full bg-primary text-primary-foreground"
                        onClick={() => {
                          addItem({
                            id: p.id,
                            slug: p.slug,
                            name: p.name,
                            price: p.discountPrice ?? p.price,
                            image: parseImages(p.images)[0],
                          });
                          toast.success("به سبد اضافه شد", { description: p.name });
                        }}
                      >
                        <ShoppingBag className="size-4" />
                        افزودن به سبد
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </ScrollArea>

        <div className="flex items-center justify-between border-t bg-muted/30 p-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            بستن
          </Button>
          <Button variant="ghost" size="sm" onClick={clear} className="text-rose-500">
            <X className="size-4" /> پاک کردن همه
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook to add a product to compare + toggle button
export function useCompareToggle(product: CompareProduct) {
  const { add, remove, has, count, max } = useCompare();
  const toggle = () => {
    if (has(product.id)) {
      remove(product.id);
    } else {
      if (count >= max) {
        toast.warning("حداکثر ۳ محصول قابل مقایسه", {
          description: "برای افزودن، یک محصول را حذف کنید.",
        });
        return;
      }
      const ok = add(product);
      if (ok) {
        toast.success("به لیست مقایسه اضافه شد", { description: product.name });
      }
    }
  };
  return { toggle, selected: has(product.id), count, max };
}

// Compact compare toggle button (for product cards)
export function CompareToggle({ product }: { product: CompareProduct }) {
  const { toggle, selected } = useCompareToggle(product);
  return (
    <Button
      size="icon"
      variant="outline"
      aria-label={selected ? "حذف از مقایسه" : "افزودن به مقایسه"}
      aria-pressed={selected}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className={`size-8 rounded-full ${
        selected
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-background/80 backdrop-blur"
      }`}
    >
      <GitCompareArrows className="size-4" />
    </Button>
  );
}
