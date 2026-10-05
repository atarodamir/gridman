import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Skip-to-content link — visually hidden until focused. When focused (e.g.
 * via Tab), it appears as a high-contrast pill in the top-right corner.
 *
 * The main agent's page.tsx is expected to add `<main id="main">` so the
 * `#main` anchor target resolves.
 */
export function SkipToContent() {
  return (
    <a
      href="#main"
      className={cn(
        "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[100]",
        "focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground",
        "focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      )}
    >
      رفتن به محتوای اصلی
    </a>
  );
}
