"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Search, Loader2, Package, Truck, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { toFa, formatToman } from "@/lib/format";

interface TrackingStep {
  status: string;
  note?: string | null;
  location?: string | null;
  createdAt: string;
}

interface TrackingData {
  order: {
    id: string;
    trackingCode: string | null;
    status: string;
    total: number;
    phone?: string | null;
    createdAt: string;
    itemsJson: string;
  };
  timeline: TrackingStep[];
}

const STATUS_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  pending: { label: "در انتظار", icon: Clock, color: "text-amber-500" },
  paid: { label: "پرداخت‌شده", icon: CheckCircle2, color: "text-emerald-500" },
  processing: { label: "در حال آماده‌سازی", icon: Package, color: "text-blue-500" },
  shipped: { label: "ارسال‌شده", icon: Truck, color: "text-purple-500" },
  delivered: { label: "تحویل داده‌شده", icon: CheckCircle2, color: "text-emerald-600" },
  cancelled: { label: "لغو‌شده", icon: XCircle, color: "text-rose-500" },
};

export function OrderTracking() {
  const [code, setCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<TrackingData | null>(null);
  const [error, setError] = React.useState(false);

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(false);
    setData(null);
    try {
      const res = await fetch(`/api/orders/${code.trim()}/track`);
      if (!res.ok) {
        throw new Error("not-found");
      }
      const d = (await res.json()) as TrackingData;
      setData(d);
      toast.success("سفارش پیدا شد!");
    } catch {
      setError(true);
      toast.error("سفارش با این کد پیدا نشد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <Truck className="size-5 text-primary" />
          <h3 className="text-sm font-bold">پیگیری سفارش</h3>
        </div>
        <form onSubmit={track} className="mb-4 flex gap-2">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="کد پیگیری سفارش..."
            dir="ltr"
            className="text-right"
            aria-label="کد پیگیری"
          />
          <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          </Button>
        </form>

        {error && (
          <p className="py-4 text-center text-sm text-rose-500">
            سفارش با این کد پیدا نشد. کد را بررسی کنید.
          </p>
        )}

        {data && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between rounded-lg bg-secondary/60 p-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">کد سفارش</div>
                <div className="font-mono font-bold" dir="ltr">
                  {data.order.trackingCode ?? data.order.id.slice(-8)}
                </div>
              </div>
              <div className="text-left">
                <div className="text-xs text-muted-foreground">مبلغ</div>
                <div className="font-bold text-primary">{formatToman(data.order.total)}</div>
              </div>
            </div>

            {/* Timeline */}
            <ol className="relative border-r-2 border-border pr-6">
              {data.timeline.map((step, i) => {
                const meta = STATUS_META[step.status] ?? STATUS_META.pending;
                const Icon = meta.icon;
                return (
                  <li key={i} className="mb-4 last:mb-0">
                    <div className="absolute -right-2.5 flex size-5 items-center justify-center rounded-full bg-card ring-2 ring-border">
                      <Icon className={`size-3 ${meta.color}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{meta.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(step.createdAt).toLocaleDateString("fa-IR", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {step.note && (
                      <p className="mt-1 text-xs text-muted-foreground">{step.note}</p>
                    )}
                    {step.location && (
                      <p className="text-xs text-muted-foreground">📍 {step.location}</p>
                    )}
                  </li>
                );
              })}
            </ol>

            <Badge variant="outline" className="w-full justify-center py-2">
              وضعیت فعلی: {STATUS_META[data.order.status]?.label ?? data.order.status}
            </Badge>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
