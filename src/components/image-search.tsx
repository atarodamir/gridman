"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Upload, Search, Loader2, Sparkles, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/lib/cart-store";
import { formatTomanCompact, toFa } from "@/lib/format";
import { toast } from "sonner";

interface Match {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number;
  images: string;
  brand?: string | null;
  reason?: string;
}

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

export function ImageSearch() {
  const [preview, setPreview] = React.useState<string | null>(null);
  const [base64, setBase64] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [matches, setMatches] = React.useState<Match[]>([]);
  const [reason, setReason] = React.useState<string>("");
  const fileRef = React.useRef<HTMLInputElement>(null);
  const addItem = useCart((s) => s.addItem);

  const onFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("فقط تصویر آپلود کنید");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      setBase64(result);
      setMatches([]);
      setReason("");
    };
    reader.readAsDataURL(file);
  };

  const search = async () => {
    if (!base64) return;
    setLoading(true);
    setMatches([]);
    try {
      const res = await fetch("/api/image-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 }),
      });
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setMatches(data.matches ?? []);
      setReason(data.reason ?? "");
      toast.success("موردهای مشابه پیدا شد!");
    } catch {
      toast.error("خطا در جستجوی تصویری");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Upload zone */}
      <Card className="border-dashed p-6">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="size-7" />
          </div>
          <div>
            <h3 className="font-bold">تصویر گوشی دلخواه خود را آپلود کنید</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              هوش مصنوعی شبیه‌ترین محصولات ApplePlus را پیدا می‌کند
            </p>
          </div>

          {preview && (
            <div className="relative size-40 overflow-hidden rounded-2xl border bg-muted/30">
              <Image
                src={preview}
                alt="تصویر آپلودشده"
                fill
                className="object-contain p-2"
                sizes="160px"
              />
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
            }}
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-4" />
              انتخاب تصویر
            </Button>
            <Button
              onClick={search}
              disabled={!base64 || loading}
              className="bg-primary text-primary-foreground"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Search className="size-4" />
              )}
              جستجوی هوشمند
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            فرمت: JPG, PNG, WebP · حداکثر ۵MB
          </p>
        </div>
      </Card>

      {/* Results */}
      <div>
        {reason && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
            <Sparkles className="size-4 shrink-0 text-primary" />
            <span className="text-muted-foreground">{reason}</span>
          </div>
        )}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            در حال تحلیل تصویر با هوش مصنوعی...
          </div>
        ) : matches.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <Sparkles className="size-10 opacity-30" />
            <p>تصویر را آپلود و جستجو کنید تا شبیه‌ترین محصولات نمایش داده شوند.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold">{toFa(matches.length)} محصول مشابه</h3>
            {matches.map((m, i) => {
              const img = parseImg(m.images);
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="flex items-center gap-3 p-3">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted/40">
                      <Image
                        src={img}
                        alt={m.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1.5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-1 text-sm font-bold">{m.name}</div>
                      {m.brand && (
                        <div className="text-xs text-muted-foreground">{m.brand}</div>
                      )}
                      {m.reason && (
                        <div className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                          {m.reason}
                        </div>
                      )}
                      <div className="mt-1 text-sm font-black text-primary">
                        {formatTomanCompact(m.discountPrice ?? m.price)}
                      </div>
                    </div>
                    <Button
                      size="icon"
                      className="size-8 shrink-0 rounded-full bg-primary text-primary-foreground"
                      onClick={() =>
                        addItem({
                          id: m.id,
                          slug: m.slug,
                          name: m.name,
                          price: m.discountPrice ?? m.price,
                          image: img,
                        })
                      }
                      aria-label="افزودن به سبد"
                    >
                      <ShoppingBag className="size-4" />
                    </Button>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
