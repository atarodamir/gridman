"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, Loader2, Lightbulb, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toFa } from "@/lib/format";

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

const PRIORITIES = [
  { id: "camera", label: "دوربین قوی" },
  { id: "battery", label: "باتری طولانی" },
  { id: "performance", label: "عملکرد بالا" },
  { id: "display", label: "نمایشگر عالی" },
  { id: "price", label: "قیمت منصفانه" },
];

const USAGES = [
  { id: "general", label: "استفاده عمومی" },
  { id: "gaming", label: "بازی" },
  { id: "photography", label: "عکاسی" },
  { id: "business", label: "تجاری" },
  { id: "student", label: "دانشجو" },
];

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

export function AiGuideGenerator() {
  const [budget, setBudget] = React.useState<number>(500000000); // rial = 50M toman
  const [selectedPriorities, setSelectedPriorities] = React.useState<string[]>([]);
  const [usage, setUsage] = React.useState("general");
  const [loading, setLoading] = React.useState(false);
  const [intro, setIntro] = React.useState("");
  const [matches, setMatches] = React.useState<Match[]>([]);
  const [tips, setTips] = React.useState<string[]>([]);
  const [generated, setGenerated] = React.useState(false);

  const togglePriority = (id: string) => {
    setSelectedPriorities((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  };

  const generate = async () => {
    setLoading(true);
    setGenerated(false);
    try {
      const res = await fetch("/api/ai-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budget,
          priorities: selectedPriorities.map(
            (id) => PRIORITIES.find((p) => p.id === id)?.label ?? id
          ),
          usage: USAGES.find((u) => u.id === usage)?.label ?? "عمومی",
        }),
      });
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setIntro(data.intro ?? "");
      setMatches(data.matches ?? []);
      setTips(data.tips ?? []);
      setGenerated(true);
    } catch {
      setIntro("متاسفم، خطایی رخ داد. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Form */}
      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold">راهنمای خرید شخصی‌سازی‌شده</h3>
            <p className="text-[11px] text-muted-foreground">
              با هوش مصنوعی ApplePlus
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              بودجه شما (تومان)
            </label>
            <Input
              type="number"
              dir="ltr"
              className="text-right"
              value={Math.round(budget / 10)}
              onChange={(e) => setBudget(Math.max(0, Number(e.target.value) * 10))}
              placeholder="مثلاً ۵۰٬۰۰۰٬۰۰۰"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              اولویت‌ها
            </label>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => {
                const active = selectedPriorities.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => togglePriority(p.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              کاربرد اصلی
            </label>
            <Select value={usage} onValueChange={setUsage}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {USAGES.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={generate}
            disabled={loading}
            className="w-full rounded-full bg-primary text-primary-foreground"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال تولید راهنما...
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                تولید راهنما با AI
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Result */}
      <div>
        {!generated && !loading && (
          <div className="flex h-full min-h-64 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <Sparkles className="size-10 opacity-30" />
            <p>فرم را پر کنید و راهنمای شخصی‌سازی‌شده با AI دریافت کنید.</p>
          </div>
        )}
        {loading && (
          <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="size-8 animate-spin text-primary" />
            هوش مصنوعی در حال تحلیل نیاز شماست...
          </div>
        )}
        {generated && (
          <div className="space-y-4">
            {/* Answer-first */}
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <p className="text-sm leading-7">{intro}</p>
            </div>

            {/* Matches */}
            {matches.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold">
                  {toFa(matches.length)} پیشنهاد برای شما
                </h3>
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
                        </div>
                        <Button asChild size="sm" variant="outline" className="rounded-full">
                          <a href="#products">
                            <ArrowLeft className="size-3.5" />
                          </a>
                        </Button>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Tips */}
            {tips.length > 0 && (
              <div className="rounded-xl bg-amber-500/5 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Lightbulb className="size-4 text-amber-500" />
                  <h4 className="text-sm font-bold">نکات کلیدی</h4>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {tips.map((t, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-amber-500">•</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
