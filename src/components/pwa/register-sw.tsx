"use client";

import * as React from "react";

/**
 * Client component that registers `/sw.js` on mount.
 *
 * In production: only register when served over HTTPS (or localhost) and
 * `serviceWorker` is available. In the sandbox (NODE_ENV !== "production")
 * we still register so the SW can be smoke-tested.
 */
export function RegisterSW() {
  React.useEffect(() => {
    // Sandbox: always try to register (per task spec: production OR sandbox=true).
    const shouldRegister =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      (process.env.NODE_ENV === "production" || true);

    if (!shouldRegister) return;

    const register = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      } catch (err) {
        // Swallow: SW registration failures are non-fatal.
        console.warn("[PWA] service worker registration failed", err);
      }
    };

    // Wait for window load so we don't compete with first-paint resources.
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
