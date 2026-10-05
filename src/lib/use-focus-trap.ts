"use client";

import * as React from "react";

export interface UseFocusTrapOptions {
  /** Called when the Escape key is pressed while focus is trapped. */
  onEscape?: () => void;
  /**
   * If false, the hook still returns a ref but does not install any focus
   * listeners. Useful when you want to keep the ref stable across mount/unmount
   * cycles. Defaults to the value of the `active` argument.
   */
  enabled?: boolean;
}

// Selector for elements that can receive focus.
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(",");

function getFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  );
  // Filter out elements that are not visible (display:none, visibility:hidden,
  // or hidden attribute) or have a negative tabindex explicitly set.
  return nodes.filter((el) => {
    if (el.hasAttribute("disabled")) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const tabindex = el.getAttribute("tabindex");
    if (tabindex && Number(tabindex) < 0) return false;
    return true;
  });
}

/**
 * Trap keyboard focus inside the container the returned ref is attached to.
 *
 * - When `active` becomes true, the previously-focused element is remembered
 *   and focus is moved to the first focusable element inside the container.
 * - Tab / Shift+Tab cycle focus within the container.
 * - Escape triggers an optional `onEscape` callback.
 * - When `active` becomes false, focus is restored to the element that was
 *   focused before the trap was activated.
 *
 * Returns a React ref to attach to the container element.
 */
export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(
  active: boolean,
  options: UseFocusTrapOptions = {},
): React.RefObject<T | null> {
  const { onEscape } = options;
  const containerRef = React.useRef<T | null>(null);
  const previouslyFocusedRef = React.useRef<HTMLElement | null>(null);
  // Keep latest onEscape in a ref so the keydown handler is stable.
  const onEscapeRef = React.useRef(onEscape);
  React.useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  React.useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    // Remember currently focused element for later restoration.
    previouslyFocusedRef.current =
      (document.activeElement as HTMLElement | null) ?? null;

    // Move focus to first focusable element (or the container itself as a fallback).
    const focusables = getFocusable(container);
    const target = focusables[0] ?? container;
    // Use rAF so mount/transition effects settle before focus move.
    const raf = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
    });

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onEscapeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;

      const currentFocusables = getFocusable(container);
      if (currentFocusables.length === 0) {
        // No focusable children: keep focus on the container itself.
        event.preventDefault();
        container.focus();
        return;
      }
      const first = currentFocusables[0];
      const last = currentFocusables[currentFocusables.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        // Shift+Tab: if focus is on (or before) the first focusable, jump to last.
        if (!activeEl || activeEl === first || !container.contains(activeEl)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else {
        // Tab: if focus is on (or past) the last focusable, jump to first.
        if (!activeEl || activeEl === last || !container.contains(activeEl)) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    // Make the container itself programmatically focusable so it can hold
    // focus when no focusable child exists yet.
    if (!container.hasAttribute("tabindex")) {
      container.setAttribute("tabindex", "-1");
    }

    document.addEventListener("keydown", handleKeydown, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", handleKeydown, true);
      // Restore focus to the previously-focused element.
      const prev = previouslyFocusedRef.current;
      if (prev && typeof prev.focus === "function") {
        // Defer to allow the trigger element to re-render (e.g. dialog closing).
        requestAnimationFrame(() => prev.focus({ preventScroll: true }));
      }
    };
  }, [active]);

  return containerRef;
}
