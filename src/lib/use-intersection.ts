"use client";

import * as React from "react";

export interface UseInViewOptions {
  /** Margin around the root (same semantics as IntersectionObserver's rootMargin). */
  rootMargin?: string;
  /** Either a single threshold or an array of thresholds (0..1). */
  threshold?: number | number[];
  /** Element used as the viewport (defaults to the browser viewport). */
  root?: Element | Document | null;
  /**
   * If true (default), once the element enters the viewport `inView` becomes
   * true and stays true (the observer disconnects). If false, `inView` tracks
   * the live intersection state (becomes false when it leaves the viewport).
   */
  once?: boolean;
}

export interface UseInViewResult<T extends Element = HTMLElement> {
  ref: React.RefCallback<T>;
  inView: boolean;
}

/**
 * React hook wrapping IntersectionObserver. Returns a callback ref + a
 * boolean indicating whether the element is currently in view.
 *
 * SSR-safe: starts as `false` on the server and only resolves on the client
 * after mount. Properly disconnects the observer on unmount.
 */
export function useInView<T extends Element = HTMLElement>(
  options: UseInViewOptions = {},
): UseInViewResult<T> {
  const { rootMargin = "0px", threshold = 0, root = null, once = true } = options;
  const [inView, setInView] = React.useState(false);

  const observerRef = React.useRef<IntersectionObserver | null>(null);
  const elementRef = React.useRef<Element | null>(null);
  const onceRef = React.useRef(once);

  // Keep the latest `once` value without re-creating the observer.
  React.useEffect(() => {
    onceRef.current = once;
  }, [once]);

  const cleanup = React.useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  }, []);

  const ref = React.useCallback<React.RefCallback<T>>((node) => {
    // Disconnect previous observer, if any.
    cleanup();
    elementRef.current = node;
    if (!node) return;

    // SSR / no IntersectionObserver support — fall back to "always in view".
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (onceRef.current) {
              cleanup();
            }
          } else if (!onceRef.current) {
            setInView(false);
          }
        }
      },
      { root, rootMargin, threshold },
    );

    observerRef.current.observe(node);
  }, [cleanup, root, rootMargin, threshold]);

  // Cleanup on unmount.
  React.useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return { ref, inView };
}
