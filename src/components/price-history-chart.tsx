"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingDown, TrendingUp, Loader2 } from "lucide-react";
import { formatToman, toFa } from "@/lib/format";

interface PricePoint {
  date: string;
  price: number;
}

interface TooltipPayload {
  active?: boolean;
  payload?: { payload: PricePoint }[];
}

function CustomTooltip({ active, payload }: TooltipPayload) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border bg-card p-2 text-xs shadow-md">
      <div className="text-muted-foreground">
        {new Date(p.date).toLocaleDateString("fa-IR", {
          month: "long",
          year: "numeric",
        })}
      </div>
      <div className="font-black text-primary">{formatToman(p.price)}</div>
    </div>
  );
}

export function PriceHistoryChart({ slug }: { slug: string }) {
  const [data, setData] = React.useState<PricePoint[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/products/${slug}/price-history`)
      .then((r) => {
        if (!r.ok) throw new Error("err");
        return r.json();
      })
      .then((d: { points: PricePoint[]; source: string }) => {
        if (cancelled) return;
        setData(d.points ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        در حال بارگذاری نمودار قیمت...
      </div>
    );
  }

  if (error || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        نمودار قیمت در دسترس نیست.
      </div>
    );
  }

  const first = data[0]?.price ?? 0;
  const last = data[data.length - 1]?.price ?? 0;
  const change = last - first;
  const changePercent = first > 0 ? +(((change / first) * 100).toFixed(1)) : 0;
  const isUp = change >= 0;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold">نمودار قیمت ۶ ماه اخیر</h3>
          <p className="text-xs text-muted-foreground">
            تغییر قیمت نسبت به ۶ ماه پیش
          </p>
        </div>
        <div
          className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
            isUp
              ? "bg-rose-500/10 text-rose-600"
              : "bg-emerald-500/10 text-emerald-600"
          }`}
        >
          {isUp ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
          {isUp ? "+" : ""}
          {toFa(changePercent)}٪
        </div>
      </div>
      <div className="h-48 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
            <XAxis
              dataKey="date"
              tickFormatter={(d) =>
                new Date(d).toLocaleDateString("fa-IR", { month: "short" })
              }
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${Math.round(v / 10000000)}M`}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="price"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#priceGrad)"
              dot={{ r: 3, fill: "var(--primary)", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
