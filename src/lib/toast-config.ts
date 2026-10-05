/**
 * Unified toast presets — thin wrappers over `sonner`'s `toast`.
 *
 * Use these instead of importing `toast` directly so visual styling
 * stays consistent across the app (success = green checkmark, error = red X,
 * info = blue icon, promise = standard loading/success/error triad).
 *
 * The actual <Toaster> provider lives in src/app/layout.tsx — these helpers
 * assume it is mounted at top-center with RTL direction.
 *
 * Note: this file is a plain `.ts` (not `.tsx`) so we use React.createElement
 * for the lucide icons instead of JSX syntax.
 */
import { createElement, type ReactNode } from "react";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Info } from "lucide-react";

interface ToastOptions {
  description?: ReactNode;
  duration?: number;
}

/** Green-checkmark success toast. */
export function toastSuccess(title: string, description?: string, opts?: ToastOptions) {
  return toast.success(title, {
    description,
    duration: opts?.duration ?? 4000,
    icon: createElement(CheckCircle2, { className: "size-4 text-emerald-500" }),
  });
}

/** Red-X error toast (longer duration by default so users can read it). */
export function toastError(title: string, description?: string, opts?: ToastOptions) {
  return toast.error(title, {
    description,
    duration: opts?.duration ?? 6000,
    icon: createElement(XCircle, { className: "size-4 text-rose-500" }),
  });
}

/** Info-icon info toast. */
export function toastInfo(title: string, description?: string, opts?: ToastOptions) {
  return toast.info(title, {
    description,
    duration: opts?.duration ?? 4000,
    icon: createElement(Info, { className: "size-4 text-sky-500" }),
  });
}

export interface PromiseMessages<T = unknown> {
  loading: string;
  success: (data: T) => string;
  error: (err: unknown) => string;
}

/**
 * Promise-tracking toast. Wraps `toast.promise` but typed for safety.
 * Resolves to the awaited value of the input promise so callers can chain.
 *
 * @example
 *   await toastPromise(fetch('/api/orders').then(r => r.json()), {
 *     loading: 'در حال ثبت سفارش...',
 *     success: () => 'سفارش ثبت شد',
 *     error: () => 'خطا در ثبت سفارش',
 *   });
 */
export function toastPromise<T>(
  promise: Promise<T>,
  messages: PromiseMessages<T>,
): Promise<T> {
  return toast.promise(promise, {
    loading: messages.loading,
    success: messages.success,
    error: messages.error,
  });
}

// Re-export raw toast for advanced callers that need sonner's full API.
export { toast } from "sonner";
