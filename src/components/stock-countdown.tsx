"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { toFa } from "@/lib/format";

function CountdownBox({ v, l }: { v: number; l: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex size-9 items-center justify-center rounded-lg bg-primary px-2 font-black text-primary-foreground tabular-nums">
        {toFa(String(v).padStart(2, "0"))}
      </div>
      <span className="mt-1 text-[9px] text-muted-foreground">{l}</span>
    </div>
  );
}

// Countdown timer for limited-time offers. Pure client-side, 24h deadline.
export function StockCountdown({ hours = 24 }: { hours?: number }) {
  const [remaining, setRemaining] = React.useState(hours * 3600);

  React.useEffect(() => {
    const id = setInterval(() => {
      setRemaining((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;

  return (
    <div className="flex items-center gap-2">
      <Clock className="size-4 text-accent" />
      <span className="text-xs text-muted-foreground">پایان تخفیف تا:</span>
      <div className="flex items-center gap-1.5">
        <CountdownBox v={h} l="ساعت" />
        <span className="font-black text-foreground">:</span>
        <CountdownBox v={m} l="دقیقه" />
        <span className="font-black text-foreground">:</span>
        <CountdownBox v={s} l="ثانیه" />
      </div>
    </div>
  );
}
