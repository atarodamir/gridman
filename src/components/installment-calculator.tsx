"use client";

import * as React from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatToman, toFa } from "@/lib/format";

const MONTHS = [3, 6, 9, 12];

export function InstallmentCalculator({ basePrice }: { basePrice: number }) {
  const [price, setPrice] = React.useState<number>(basePrice);
  const [months, setMonths] = React.useState<number>(6);
  const [downPayment, setDownPayment] = React.useState<number>(0);

  // ApplePlus installment policy: 0% interest for 3-6 months, 4% for 9, 8% for 12
  const interestRate = months === 3 ? 0 : months === 6 ? 0 : months === 9 ? 0.04 : 0.08;
  const principal = Math.max(0, price - downPayment);
  const totalWithInterest = Math.round(principal * (1 + interestRate));
  const monthly = Math.round(totalWithInterest / months);
  const totalPaid = downPayment + totalWithInterest;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Calculator className="size-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold">محاسب خرید اقساطی</h3>
          <p className="text-[11px] text-muted-foreground">
            بدون بهره تا ۶ ماه · ۴٪ تا ۹ ماه · ۸٪ تا ۱۲ ماه
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            قیمت محصول (تومان)
          </label>
          <Input
            type="number"
            dir="ltr"
            className="text-right"
            value={Math.round(price / 10)}
            onChange={(e) => setPrice(Math.max(0, Number(e.target.value) * 10))}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            پیش‌پرداخت (تومان)
          </label>
          <Input
            type="number"
            dir="ltr"
            className="text-right"
            value={Math.round(downPayment / 10)}
            onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) * 10))}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            تعداد ماه
          </label>
          <Select
            value={String(months)}
            onValueChange={(v) => setMonths(Number(v))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {toFa(m)} ماه
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-secondary/60 p-3">
          <div className="text-[10px] text-muted-foreground">قسط ماهانه</div>
          <div className="text-base font-black text-primary">
            {formatToman(monthly)}
          </div>
        </div>
        <div className="rounded-xl bg-secondary/60 p-3">
          <div className="text-[10px] text-muted-foreground">مبلغ کل</div>
          <div className="text-base font-black">{formatToman(totalPaid)}</div>
        </div>
        <div className="rounded-xl bg-secondary/60 p-3">
          <div className="text-[10px] text-muted-foreground">سود بانکی</div>
          <div className="text-base font-black text-emerald-600">
            {toFa(Math.round(interestRate * 100))}٪
          </div>
        </div>
      </div>

      <Button className="mt-4 w-full rounded-full bg-primary text-primary-foreground">
        درخواست خرید اقساطی
      </Button>
    </div>
  );
}
