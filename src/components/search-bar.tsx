"use client";

import * as React from "react";
import Image from "next/image";
import { Search, X, Loader2, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { VoiceSearch } from "@/components/voice-search";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatTomanCompact, toFa } from "@/lib/format";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  discountPrice?: number;
  images: string;
  brand?: { name: string } | null;
  ratingAvg: number;
  stock: number;
}

function parseImg(s: string): string {
  try {
    const a = JSON.parse(s);
    return Array.isArray(a) ? a[0] || "/logo.svg" : "/logo.svg";
  } catch {
    return "/logo.svg";
  }
}

export function SearchBar() {
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = React.useCallback((q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      setLoading(false);
      setOpen(false);
      return;
    }
    setLoading(true);
    setOpen(true);
    fetch(`/api/products?q=${encodeURIComponent(q)}&featured=0`)
      .then((r) => r.json())
      .then((d: { products: SearchResult[] }) => {
        setResults(d.products ?? []);
        setLoading(false);
      })
      .catch(() => {
        setResults([]);
        setLoading(false);
      });
  }, []);

  const onChange = (v: string) => {
    setQuery(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(v), 300);
  };

  const clear = () => {
    setQuery("");
    setResults([]);
    setOpen(false);
    inputRef.current?.focus();
  };

  // Keyboard shortcut: "/" focuses search
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative w-full">
      <Popover open={open && query.trim().length >= 2} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => query.trim().length >= 2 && setOpen(true)}
              placeholder="جستجوی گوشی... (مثلاً آیفون ۱۶)"
              className="h-10 rounded-full bg-secondary pr-9 pl-12 text-sm"
              aria-label="جستجوی محصولات"
              role="combobox"
              aria-expanded={open}
            />
            {query ? (
              <button
                onClick={clear}
                aria-label="پاک کردن"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : (
              <div className="absolute left-1 top-1/2 -translate-y-1/2">
                <VoiceSearch onTranscript={(t) => onChange(t)} />
              </div>
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent
          align="stretch"
          sideOffset={6}
          className="w-[--radix-popover-trigger-width] min-w-[320px] p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="max-h-80 overflow-auto ap-scroll">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                در حال جستجو...
              </div>
            ) : results.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                نتیجه‌ای یافت نشد. عبارت دیگری امتحان کنید.
              </div>
            ) : (
              <ul className="divide-y divide-border/40">
                {results.map((r) => {
                  const img = parseImg(r.images);
                  return (
                    <li key={r.id}>
                      <a
                        href="#products"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 p-3 transition-colors hover:bg-secondary/60"
                      >
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted/40">
                          <Image
                            src={img}
                            alt={r.name}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-1 text-sm font-bold">
                            {r.name}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            {r.brand && <span>{r.brand.name}</span>}
                            {r.ratingAvg > 0 && (
                              <span className="text-amber-500">★ {toFa(r.ratingAvg.toFixed(1))}</span>
                            )}
                            {r.stock <= 5 && r.stock > 0 && (
                              <Badge variant="secondary" className="text-[9px]">
                                {toFa(r.stock)} مانده
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0 text-left">
                          <div className="text-sm font-black text-primary">
                            {formatTomanCompact(r.discountPrice ?? r.price)}
                          </div>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <TrendingUp className="size-3" />
              {toFa(results.length)} نتیجه
            </span>
            <span>
              <kbd className="rounded border bg-card px-1.5 py-0.5">ESC</kbd> بستن
            </span>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
