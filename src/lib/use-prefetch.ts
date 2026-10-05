"use client";

import * as React from "react";

const prefetchedUrls = new Set<string>();

export interface UsePrefetchOnHoverResult {
  onMouseEnter: () => void;
  onFocus: () => void;
}

/**
 * Returns spread-able event handlers that prefetch a given URL when the user
 * hovers or focuses the bound element. Repeated hover/focus on the same URL
 * is a no-op (tracked via a module-level Set so it survives across renders).
 *
 * Usage:
 *   const handlers = usePrefetchOnHover(`/api/products/${slug}`);
 *   <Link href={...} {...handlers}>…</Link>
 *
 * The actual prefetch is a `fetch(url, { method: "GET" })` — the result is
 * cached by the browser HTTP cache, so a subsequent navigation hits cache.
 */
export function usePrefetchOnHover(url: string | null | undefined): UsePrefetchOnHoverResult {
  const doPrefetch = React.useCallback(() => {
    if (!url) return;
    if (prefetchedUrls.has(url)) return;
    prefetchedUrls.add(url);
    // Fire and forget — best-effort prefetch.
    fetch(url, { method: "GET" }).catch(() => {
      // If it failed, remove from the set so we can retry later.
      prefetchedUrls.delete(url);
    });
  }, [url]);

  return React.useMemo(
    () => ({ onMouseEnter: doPrefetch, onFocus: doPrefetch }),
    [doPrefetch],
  );
}
