"use client";

import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { useInView } from "@/lib/use-intersection";

interface AsyncProductsProps {
  /** Optional API URL — defaults to `/api/products`. */
  endpoint?: string;
  /** Grid columns class string. Default matches the featured-products grid. */
  columns?: string;
  /** Number of skeleton placeholders to show. */
  skeletonCount?: number;
  /** Use IntersectionObserver to defer fetch until scrolled into view. */
  lazy?: boolean;
  /** Optional className for the wrapper. */
  className?: string;
}

/**
 * Demo component for skeleton loading + intersection-based deferred fetch:
 * renders `ProductGridSkeleton` while `/api/products` is in flight, then
 * `ProductCard`s in a responsive grid. Shows a friendly Persian error state
 * with a Retry button if the fetch fails.
 */
export function AsyncProducts({
  endpoint = "/api/products",
  columns = "grid-cols-2 md:grid-cols-4",
  skeletonCount = 8,
  lazy = true,
  className,
}: AsyncProductsProps) {
  const [products, setProducts] = React.useState<ProductCardData[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const startedRef = React.useRef(false);

  const { ref, inView } = useInView<HTMLDivElement>({
    rootMargin: "300px",
    once: true,
  });

  const shouldFetch = !lazy || inView;

  React.useEffect(() => {
    if (!shouldFetch) return;
    // Defensive guard against StrictMode double-fire.
    if (startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(endpoint, { headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { products?: ProductCardData[] };
        if (cancelled) return;
        setProducts(json.products ?? []);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e : new Error(String(e)));
        // Reset the started flag so a retry actually re-fetches.
        startedRef.current = false;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [shouldFetch, endpoint, reloadKey]);

  const handleRetry = React.useCallback(() => {
    setError(null);
    setProducts(null);
    startedRef.current = false;
    setReloadKey((k) => k + 1);
  }, []);

  return (
    <div ref={ref} className={className} aria-busy={!products && !error}>
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center"
        >
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              بارگذاری محصولات ناموفق بود
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{error.message}</p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={handleRetry}>
            <RefreshCw className="ml-2 size-4" aria-hidden="true" />
            تلاش مجدد
          </Button>
        </div>
      ) : products && products.length > 0 ? (
        <div className={`grid gap-4 ${columns}`}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : products && products.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          محصولی یافت نشد.
        </p>
      ) : (
        <ProductGridSkeleton count={skeletonCount} columns={columns} />
      )}
    </div>
  );
}
