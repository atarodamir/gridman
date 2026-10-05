"use client";

import * as React from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Listens for `beforeinstallprompt`, captures the deferred event, and shows a
 * custom "نصب اپلیکیشن" button. When dismissed, sets a localStorage flag
 * for 7 days so the prompt doesn't keep nagging the user.
 *
 * The prompt is auto-hidden if:
 * - the user already dismissed it within the last 7 days
 * - the app is already installed (beforeinstallprompt won't fire)
 * - the browser doesn't support PWA install
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ap_pwa_install_dismissed_until";
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function InstallPrompt() {
  const [deferred, setDeferred] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    // Don't show if dismissed within last 7 days.
    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const until = Number(raw);
        if (Number.isFinite(until) && until > Date.now()) {
          return;
        }
      }
    } catch {
      // localStorage unavailable — proceed normally.
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = React.useCallback(async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "dismissed") {
        dismissFor7Days();
      }
    } catch {
      // Swallow — best-effort install flow.
    } finally {
      setVisible(false);
      setDeferred(null);
    }
  }, [deferred]);

  const handleDismiss = React.useCallback(() => {
    dismissFor7Days();
    setVisible(false);
    setDeferred(null);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="نصب اپلیکیشن ApplePlus"
      className="fixed inset-x-2 bottom-2 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-xl border border-border/60 bg-card/95 p-3 shadow-xl backdrop-blur supports-[backdrop-filter]:bg-card/80 sm:inset-x-auto sm:left-4 sm:bottom-4"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Download className="size-5" aria-hidden="true" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">نصب اپلیکیشن</p>
        <p className="text-xs text-muted-foreground">
          ApplePlus را روی صفحه خانه خود نصب کنید.
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={handleInstall}
        className="shrink-0"
      >
        نصب
      </Button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="بستن"
        className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function dismissFor7Days() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_MS));
  } catch {
    // localStorage unavailable — best-effort.
  }
}
