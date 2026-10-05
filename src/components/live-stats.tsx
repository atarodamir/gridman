"use client";

import * as React from "react";
import { io, type Socket } from "socket.io-client";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface VisitorPayload {
  count: number;
}

interface PriceTickPayload {
  productId: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  timestamp: number;
}

// Connects to the price-ticker mini-service via the Caddy gateway pattern.
// NEVER use http://localhost:3003 directly; always io("/?XTransformPort=3003").
export function LiveStats() {
  const [count, setCount] = React.useState<number | null>(null);
  const [connected, setConnected] = React.useState(false);
  const socketRef = React.useRef<Socket | null>(null);

  React.useEffect(() => {
    // io("/?XTransformPort=3003") — relative path through gateway
    const socket = io("/?XTransformPort=3003", {
      path: "/",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("reconnect_failed", () => setConnected(false));
    socket.on("visitor-count", (d: VisitorPayload) => setCount(d.count));

    return () => {
      socket.removeAllListeners();
      socket.close();
      socketRef.current = null;
    };
  }, []);

  if (!connected) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground/40" />
        <span>در حال اتصال...</span>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
      </span>
      <Users className="size-3.5 text-emerald-500" />
      <span className="font-bold text-foreground">
        {count !== null ? new Intl.NumberFormat("fa-IR").format(count) : "—"}
      </span>
      <span>نفر آنلاین</span>
    </span>
  );
}

// Compact live price ticker (recent price changes)
export function LivePriceTicker() {
  const [tick, setTick] = React.useState<PriceTickPayload | null>(null);
  const [connected, setConnected] = React.useState(false);

  React.useEffect(() => {
    const socket = io("/?XTransformPort=3003", {
      path: "/",
      transports: ["websocket", "polling"],
      reconnection: true,
    });
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("price-tick", (d: PriceTickPayload) => setTick(d));
    return () => {
      socket.removeAllListeners();
      socket.close();
    };
  }, []);

  if (!connected || !tick) {
    return null;
  }

  const up = tick.change >= 0;
  return (
    <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-3 py-1 text-xs backdrop-blur ap-glass">
      <span className="size-1.5 animate-pulse rounded-full bg-accent" />
      <span className="font-bold">{tick.name}</span>
      <span className="text-muted-foreground">·</span>
      <span className={up ? "text-emerald-600" : "text-rose-600"}>
        {up ? "▲" : "▼"}{" "}
        {new Intl.NumberFormat("fa-IR").format(Math.abs(tick.changePercent))}٪
      </span>
    </div>
  );
}
