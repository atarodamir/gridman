"use client";

import * as React from "react";
import { useInView } from "@/lib/use-intersection";

export interface LazySectionProps {
  children: React.ReactNode;
  /** Element shown while the section is still off-screen. */
  fallback?: React.ReactNode;
  /** Margin around the root for the IntersectionObserver. Default "200px". */
  rootMargin?: string;
  /** Render `children` only when in view (default true). When false, children are always rendered but the hook still tracks inView via the wrapping div. */
  whenInView?: boolean;
  /** Optional className for the wrapper div. */
  className?: string;
}

/**
 * Wraps children, rendering a lightweight `fallback` placeholder while the
 * section is still off-screen. Once the wrapper scrolls into view (with a
 * 200px rootMargin by default for early hydration), the real children are
 * rendered and kept mounted.
 *
 * Useful for deferring the cost of heavy below-the-fold sections (charts,
 * carousels, large lists) until they're actually about to be seen.
 */
export function LazySection({
  children,
  fallback,
  rootMargin = "200px",
  whenInView = true,
  className,
}: LazySectionProps) {
  // With `once: true`, the hook disconnects after the first entry, so `inView`
  // stays `true` for the lifetime of this component — no separate "rendered"
  // ref is needed.
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin, once: true });

  const showChildren = !whenInView || inView;
  const placeholder = fallback ?? <div className="h-32" aria-hidden="true" />;

  return (
    <div ref={ref} className={className}>
      {showChildren ? children : placeholder}
    </div>
  );
}
