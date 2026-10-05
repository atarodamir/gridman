"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calculator, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { formatToman, toFa } from "@/lib/format";

const schema = z.object({
  name: z.string().min(2, "نام را کامل وارد کنید"),
  phone: z.string().min(10, "شماره موبایل معتبر وارد کنید"),
  brand: z.string().min(1, "برند را انتخاب کنید"),
  model: z.string().min(1, "مدل گوشی را وارد کنید"),
  storage: z.string().optional(),
  condition: z.enum(["like-new", "good", "fair", "broken"]),
});

type FormValues = z.infer<typeof schema>;

const conditionLabels: Record<FormValues["condition"], string> = {
  "like-new": "نو به نو",
  good: "خوب",
  fair: "متوسط",
  broken: "خراب/تخفیفی",
};

export function UsedPhoneEstimator() {
  const [result, setResult] = React.useState<number | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      brand: "",
      model: "",
      storage: "",
      condition: "good",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch("/api/used-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "خطا در ثبت درخواست");
      }
      const data = await res.json();
      setResult(data.estimatedPrice);
      toast.success("قیمت برآورد شد", {
        description: "همکاران ما برای تایید نهایی تماس می‌گیرند.",
      });
    } catch (e) {
      toast.error("خطا در ثبت درخواست", {
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>نام و نام خانوادگی</FormLabel>
              <FormControl>
                <Input placeholder="مثلاً علی رضایی" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>شماره موبایل</FormLabel>
              <FormControl>
                <Input
                  placeholder="091xxxxxxxx"
                  inputMode="tel"
                  dir="ltr"
                  className="text-right"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="brand"
          render={({ field }) => (
            <FormItem>
              <FormLabel>برند گوشی</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب برند" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="apple">Apple (آیفون)</SelectItem>
                  <SelectItem value="samsung">Samsung (سامسونگ)</SelectItem>
                  <SelectItem value="xiaomi">Xiaomi (شیائومی)</SelectItem>
                  <SelectItem value="huawei">Huawei</SelectItem>
                  <SelectItem value="other">سایر</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="model"
          render={({ field }) => (
            <FormItem>
              <FormLabel>مدل گوشی</FormLabel>
              <FormControl>
                <Input placeholder="مثلاً iPhone 13 Pro 128GB" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="storage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>حافظه (اختیاری)</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب حافظه" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="64">64 گیگابایت</SelectItem>
                  <SelectItem value="128">128 گیگابایت</SelectItem>
                  <SelectItem value="256">256 گیگابایت</SelectItem>
                  <SelectItem value="512">512 گیگابایت</SelectItem>
                  <SelectItem value="1tb">1 ترابایت</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="condition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>وضعیت گوشی</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب وضعیت" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {(["like-new", "good", "fair", "broken"] as const).map((c) => (
                    <SelectItem key={c} value={c}>
                      {conditionLabels[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="md:col-span-2">
          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-primary-foreground md:w-auto"
            size="lg"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال برآورد...
              </>
            ) : (
              <>
                <Calculator className="size-4" />
                استعلام قیمت گوشی
              </>
            )}
          </Button>
        </div>

        {result !== null && (
          <div className="md:col-span-2 flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
            <CheckCircle2 className="size-6 shrink-0 text-emerald-600" />
            <div>
              <div className="text-sm text-muted-foreground">قیمت برآوردی شما:</div>
              <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                {formatToman(result)}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                همکاران ما برای تایید نهایی و هماهنگی تحویل، تا {toFa("۲۴")} ساعت
                آینده تماس می‌گیرند.
              </div>
            </div>
          </div>
        )}
      </form>
    </Form>
  );
}
