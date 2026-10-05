import * as React from "react";
import { cn } from "@/lib/utils";

export interface LiveRegionProps {
  /** Text to announce to screen readers. */
  children?: React.ReactNode;
  /** When "assertive", screen readers interrupt the current announcement. */
  assertive?: boolean;
  /** Re-announce even if the text hasn't changed (useful for counts). */
  atomic?: boolean;
  /** Re-announce whenever the element becomes relevant. Default: additions. */
  relevant?: "additions" | "additions text" | "all" | "text" | "removals";
  /** Optional className (component is visually hidden regardless). */
  className?: string;
  /** Optional id — useful if you want to update it imperatively elsewhere. */
  id?: string;
}

/**
 * Visually-hidden live region for screen-reader announcements.
 *
 * Defaults to `aria-live="polite"` (announce when SR is idle). Pass `assertive`
 * for higher-priority announcements (e.g. errors). Combined with `aria-atomic`
 * so screen readers re-read the entire region on update (rather than only the
 * changed nodes).
 *
 * Usage:
 *   <LiveRegion>{`سبد خرید: ${count} کالا`}</LiveRegion>
 */
export function LiveRegion({
  children,
  assertive = false,
  atomic = true,
  relevant = "additions text",
  className,
  id,
}: LiveRegionProps) {
  return (
    <div
      id={id}
      aria-live={assertive ? "assertive" : "polite"}
      aria-atomic={atomic}
      aria-relevant={relevant}
      role="status"
      className={cn("sr-only", className)}
    >
      {children}
    </div>
  );
}
