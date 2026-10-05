"use client";

import * as React from "react";
import { ArrowRightLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { formatToman, toFa } from "@/lib/format";
import { toast } from "sonner";

// Trade-in calculator — estimates how much your old phone is worth toward a new one
export function TradeInCalculator({ newPhonePrice }: { newPhonePrice: number }) {
  const [oldBrand, setOldBrand] = React.useState("apple");
  const [oldModel, setOldModel] = React.useState("");
  const [oldStorage, setOldStorage] = React.useState("128");
  const [oldCondition, setOldCondition] = React.useState("good");
  const [estimate, setEstimate] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(false);

  const STORAGE_FACTOR: Record<string, number> = {
    "64": 0.85,
    "128": 1.0,
    "256": 1.15,
    "512": 1.3,
    "1tb": 1.45,
  };
  const CONDITION_FACTOR: Record<string, number> = {
    "like-new": 0.7,
    good: 0.55,
    fair: 0.4,
    broken: 0.2,
  };

  const calculate = async () => {
    if (!oldModel.trim()) {
      toast.warning("مدل گوشی قدیمی را وارد کنید");
      return;
    }
    setLoading(true);
    setEstimate(null);
    // Simulate backend calculation (in real impl: POST /api/used-phone)
    await new Promise((r) => setTimeout(r, 800));
    const base = Math.max(4000000, oldModel.length * 1500000 + oldBrand.length * 800000);
    const est = Math.round(
      (base * STORAGE_FACTOR[oldStorage] * CONDITION_FACTOR[oldCondition]) / 100000
    ) * 100000;
    setEstimate(est);
    setLoading(false);
    toast.success("قیمت برآورد شد!");
  };

  const remaining = newPhonePrice - (estimate ?? 0);

  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ArrowRightLeft className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold">ماشین حساب تعویض گوشی</h3>
            <p className="text-[11px] text-muted-foreground">
              گوشی قدیمی خود را بفروشید و تخفیف بگیرید
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">برند گوشی قدیمی</label>
            <Select value={oldBrand} onValueChange={setOldBrand}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="samsung">Samsung</SelectItem>
                <SelectItem value="xiaomi">Xiaomi</SelectItem>
                <SelectItem value="huawei">Huawei</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">مدل</label>
            <Input
              value={oldModel}
              onChange={(e) => setOldModel(e.target.value)}
              placeholder="مثلاً iPhone 13"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">حافظه</label>
            <Select value={oldStorage} onValueChange={setOldStorage}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="64">۶۴ GB</SelectItem>
                <SelectItem value="128">۱۲۸ GB</SelectItem>
                <SelectItem value="256">۲۵۶ GB</SelectItem>
                <SelectItem value="512">۵۱۲ GB</SelectItem>
                <SelectItem value="1tb">۱ TB</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">وضعیت</label>
            <Select value={oldCondition} onValueChange={setOldCondition}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="like-new">نو به نو</SelectItem>
                <SelectItem value="good">خوب</SelectItem>
                <SelectItem value="fair">متوسط</SelectItem>
                <SelectItem value="broken">خراب</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={calculate}
          disabled={loading}
          className="mt-3 w-full rounded-full bg-primary text-primary-foreground"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowRightLeft className="size-4" />}
          برآورد قیمت تعویض
        </Button>

        {estimate !== null && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3">
              <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">ارزش گوشی قدیمی شما</div>
                <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                  {formatToman(estimate)}
                </div>
              </div>
            </div>
            <div className="rounded-xl border p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">قیمت گوشی جدید</span>
                <span className="font-bold">{formatToman(newPhonePrice)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-muted-foreground">تخفیف تعویض</span>
                <span className="font-bold text-emerald-600">- {formatToman(estimate)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t pt-2">
                <span className="font-bold">مبلغ قابل پرداخت</span>
                <span className="font-black text-primary">{formatToman(Math.max(0, remaining))}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
