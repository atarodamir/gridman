/**
 * Reusable skeleton loaders matching the production component layouts.
 * Use these anywhere a ProductCard / blog card / chart is expected to load
 * (suspense fallbacks, optimistic UI, ISR streaming).
 */
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Skeleton matching `ProductCard` layout:
 * square image area -> brand row -> title (2 lines) -> warranty row -> price row.
 */
export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border/60 bg-card",
        className,
      )}
    >
      {/* Image area (matches aspect-square of ProductCard) */}
      <Skeleton className="aspect-square w-full rounded-none bg-muted/50" />

      {/* Body */}
      <div className="flex flex-col gap-3 p-4">
        {/* Brand + rating row */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-10" />
        </div>

        {/* Title (2 lines) */}
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />

        {/* Warranty row */}
        <Skeleton className="h-3 w-24" />

        {/* Price row */}
        <div className="mt-1 flex items-end justify-between gap-2">
          <div className="flex flex-col gap-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="size-9 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Grid of ProductCardSkeleton — matches the `grid-cols-2 md:grid-cols-4`
 * layout used for the featured products section and `md:grid-cols-3` layout
 * used for the all-products section.
 */
export function ProductGridSkeleton({
  count = 8,
  columns = "grid-cols-2 md:grid-cols-4",
  className,
}: {
  count?: number;
  columns?: string;
  className?: string;
}) {
  const safeCount = Math.max(1, count);
  return (
    <div className={cn("grid gap-4", columns, className)} aria-hidden="true">
      {Array.from({ length: safeCount }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Skeleton matching the blog/buying-guide card layout on the homepage
 * (md:grid-cols-2). Has a header area (badge + date + title + excerpt)
 * and a footer (avatar + author + "continue reading" button).
 */
export function BlogCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border/60 bg-card",
        className,
      )}
    >
      <div className="flex flex-col gap-2 p-6">
        {/* Badge + date row */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>
        {/* Title (2 lines) */}
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        {/* Excerpt (3 lines) */}
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border/40 p-6 pt-4">
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex flex-col gap-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-2.5 w-28" />
          </div>
        </div>
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </div>
  );
}

/**
 * Skeleton matching the price-history chart area used in ProductQuickView
 * and on product detail pages. Uses a fixed 220px height with animated
 * bars to suggest a chart without implying exact data.
 */
export function ChartSkeleton({
  height = 220,
  className,
}: {
  height?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("w-full overflow-hidden rounded-xl border border-border/60 bg-card p-4", className)}
      style={{ height }}
      aria-hidden="true"
      role="status"
    >
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="flex h-[calc(100%-2rem)] items-end gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-t-md bg-muted/60"
            style={{ height: `${30 + ((i * 13) % 60)}%` }}
          />
        ))}
      </div>
    </div>
  );
}
