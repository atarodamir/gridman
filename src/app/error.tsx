"use client";

/**
 * Global error boundary. Renders whenever a React Server Component or
 * Client Component inside the app tree throws an unhandled error.
 *
 * Behavior:
 *   - Friendly Persian message
 *   - Reset button (re-runs the segment)
 *   - Logo + retry
 *   - Stack trace collapsed by default and completely hidden in production
 */
import * as React from "react";
import Link from "next/link";
import { RefreshCw, Home, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isProduction = process.env.NODE_ENV === "production";
  const [showStack, setShowStack] = React.useState(false);

  // Logging hook — kept client-side only to avoid SSR noise.
  React.useEffect(() => {
    console.error("[ApplePlus] runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <Link
        href="/"
        className="flex items-center gap-2"
        aria-label="خانه ApplePlus"
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-xl font-black text-primary-foreground">
          A+
        </span>
        <span className="text-2xl font-black tracking-tight">
          Apple<span className="text-accent">Plus</span>
        </span>
      </Link>

      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-8" />
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-black md:text-3xl">
          مشکلی پیش آمد. دوباره تلاش کنید.
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          خطای غیرمنتظره‌ای رخ داد. می‌توانید دوباره تلاش کنید یا در صورت تداوم
          مشکل با پشتیبانی ۰۳۱-۶۶۷۷۱۲۳۴ تماس بگیرید.
        </p>
        {error.digest && (
          <p className="text-[11px] text-muted-foreground/70">
            کد خطا: <code className="font-mono">{error.digest}</code>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset} size="lg" className="rounded-full">
          <RefreshCw className="size-4" />
          تلاش مجدد
        </Button>
        <Button asChild variant="outline" size="lg" className="rounded-full">
          <Link href="/">
            <Home className="size-4" />
            بازگشت به خانه
          </Link>
        </Button>
      </div>

      {!isProduction && error.stack && (
        <div className="mt-4 w-full max-w-3xl text-left" dir="ltr">
          <button
            onClick={() => setShowStack((s) => !s)}
            className="text-xs text-muted-foreground hover:underline"
          >
            {showStack ? "[-] Hide stack trace" : "[+] Show stack trace (dev only)"}
          </button>
          {showStack && (
            <pre className="mt-2 max-h-72 overflow-auto rounded-lg border bg-muted/50 p-4 text-[11px] leading-5 text-muted-foreground ap-scroll">
              {error.stack}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
