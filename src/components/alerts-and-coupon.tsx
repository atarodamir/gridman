"use client";

import * as React from "react";
import { Bell, BellRing, Tag, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { z } from "zod";
import { formatToman, toFa } from "@/lib/format";

const emailSchema = z.string().email("ایمیل معتبر وارد کنید");

// ─── Price Drop Alert ─────────────────────────────────────────────
export function PriceDropAlert({ productId, currentPrice }: { productId: string; currentPrice: number }) {
  const [email, setEmail] = React.useState("");
  const [target, setTarget] = React.useState<number>(Math.round((currentPrice * 0.9) / 100000) * 100000);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), productId, targetPrice: target }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
      toast.success("هشدار قیمت ثبت شد!", {
        description: `وقتی قیمت به ${formatToman(target)} رسید، به شما خبر می‌دهیم.`,
      });
    } catch {
      toast.error("خطا در ثبت هشدار");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm">
        <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
        <span>هشدار فعال شد. به محض افت قیمت به شما اطلاع می‌دهیم.</span>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <Bell className="size-4 text-primary" />
          <h4 className="text-sm font-bold">هشدار افت قیمت</h4>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          وقتی قیمت به عدد دلخواه شما رسید، اطلاع بده.
        </p>
        <form onSubmit={submit} className="space-y-2">
          <Input
            type="email"
            dir="ltr"
            className="text-right"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ایمیل شما"
            required
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">قیمت هدف:</span>
            <Input
              type="number"
              dir="ltr"
              className="flex-1 text-right text-sm"
              value={Math.round(target / 10)}
              onChange={(e) => setTarget(Math.max(0, Number(e.target.value) * 10))}
            />
            <span className="text-xs text-muted-foreground">تومان</span>
          </div>
          <Button type="submit" disabled={loading} className="w-full rounded-full bg-primary text-primary-foreground" size="sm">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <BellRing className="size-4" />}
            ثبت هشدار
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Back in Stock Alert ──────────────────────────────────────────
export function BackInStockAlert({ productId }: { productId: string }) {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), productId }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
      toast.success("هشدار موجودی ثبت شد!");
    } catch {
      toast.error("خطا در ثبت");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3 text-xs">
        <CheckCircle2 className="size-4 text-emerald-600" />
        به محض موجود شدن، اطلاع می‌دهیم.
      </div>
    );
  }

  return (
    <Card className="border-amber-500/40 bg-amber-500/5">
      <CardContent className="p-4">
        <div className="mb-2 flex items-center gap-2">
          <Bell className="size-4 text-amber-600" />
          <span className="text-sm font-bold">هشدار مجدد موجود شدن</span>
        </div>
        <form onSubmit={submit} className="flex gap-2">
          <Input
            type="email"
            dir="ltr"
            className="flex-1 text-right text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ایمیل شما"
            required
          />
          <Button type="submit" disabled={loading} size="sm" className="bg-amber-600 text-white">
            {loading ? <Loader2 className="size-4 animate-spin" /> : "اعلام"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ─── Coupon Input (for cart drawer) ────────────────────────────────
export function CouponInput({ cartTotal, onApplied }: { cartTotal: number; onApplied: (discount: number, code: string) => void }) {
  const [code, setCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [applied, setApplied] = React.useState<string | null>(null);

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase(), cartTotal }),
      });
      const data = await res.json();
      if (!data.valid) {
        toast.error("کد نامعتبر", { description: data.reason });
        return;
      }
      setApplied(code.trim().toUpperCase());
      onApplied(data.discount, code.trim().toUpperCase());
      toast.success("کد تخفیف اعمال شد!", {
        description: `${toFa(data.discount ? Math.round((data.discount / cartTotal) * 100) : 0)}٪ تخفیف`,
      });
    } catch {
      toast.error("خطا در بررسی کد");
    } finally {
      setLoading(false);
    }
  };

  if (applied) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-2 text-sm">
        <span className="flex items-center gap-1.5">
          <Tag className="size-3.5 text-emerald-600" />
          کد <code className="font-bold">{applied}</code> اعمال شد
        </span>
        <button
          onClick={() => { setApplied(null); setCode(""); onApplied(0, ""); }}
          className="text-xs text-rose-500 hover:underline"
        >
          حذف
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply} className="flex gap-2">
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="کد تخفیف..."
        dir="ltr"
        className="flex-1 text-right text-sm uppercase"
        aria-label="کد تخفیف"
      />
      <Button type="submit" disabled={loading} size="sm" variant="outline" className="rounded-full">
        {loading ? <Loader2 className="size-4 animate-spin" /> : "اعمال"}
      </Button>
    </form>
  );
}
