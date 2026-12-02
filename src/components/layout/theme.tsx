"use client";

import { useCallback, useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type ThemeId = "emerald" | "saffron" | "wine";

export const THEMES: {
  id: ThemeId;
  label: string;
  desc: string;
  swatch: [string, string, string];
}[] = [
  { id: "emerald", label: "زمردی", desc: "سبز کهربایی کلاسیک", swatch: ["#0e3f37", "#c8a25e", "#f7f4ee"] },
  { id: "saffron", label: "زعفرانی", desc: "طلایی کهربایی گرم", swatch: ["#8a5a14", "#c07f2b", "#fbf5ea"] },
  { id: "wine", label: "شرابی", desc: "زرشکی با رزگلد", swatch: ["#6f2133", "#c98a5e", "#fbf4f1"] },
];

const STORAGE_KEY = "sa-theme";

export function applyTheme(id: ThemeId, animate = true) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 600);
  }
  if (id === "emerald") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = id;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("sa-theme-change", { detail: id }));
}

function subscribe(onChange: () => void) {
  window.addEventListener("sa-theme-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("sa-theme-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): ThemeId {
  const t = document.documentElement.dataset.theme;
  return t === "saffron" || t === "wine" ? t : "emerald";
}

function getServerSnapshot(): ThemeId {
  return "emerald";
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setThemeId = useCallback((id: ThemeId) => applyTheme(id), []);
  return { theme, setThemeId };
}

/** دکمه تغییر تم با منوی کشویی — برای هدر دسکتاپ و موبایل */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setThemeId } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="تغییر تم رنگی"
          className={cn(
            "relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-primary",
            className
          )}
        >
          <Palette className="h-5 w-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2">
        <DropdownMenuLabel className="px-2 py-1.5 text-xs font-bold text-muted-foreground">
          تم رنگی سایت
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setThemeId(t.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-right transition-colors hover:bg-accent",
              theme === t.id && "bg-accent/70"
            )}
          >
            <span className="flex shrink-0 -space-x-1.5 rtl:space-x-reverse">
              {t.swatch.map((c, i) => (
                <span
                  key={i}
                  className="h-5 w-5 rounded-full border-2 border-card shadow-sm"
                  style={{ background: c }}
                />
              ))}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-extrabold">{t.label}</span>
              <span className="text-[10.5px] text-muted-foreground">{t.desc}</span>
            </span>
            {theme === t.id && <Check className="mr-auto h-4 w-4 shrink-0 text-primary" />}
          </button>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** ردیف انتخاب تم — برای منوی کشویی موبایل */
export function ThemeSwatchRow() {
  const { theme, setThemeId } = useTheme();

  return (
    <div className="grid grid-cols-3 gap-2">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setThemeId(t.id)}
          aria-pressed={theme === t.id}
          className={cn(
            "flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition-all",
            theme === t.id
              ? "border-gold bg-gold/10 shadow-sm"
              : "border-border bg-card hover:border-gold/50"
          )}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full shadow-inner" style={{ background: t.swatch[0] }}>
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: t.swatch[1] }} />
          </span>
          <span className="text-[11px] font-extrabold">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
