"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag, Menu, Search, Phone, MapPin, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetHeader,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchBar } from "@/components/search-bar";
import { LiveStats } from "@/components/live-stats";
import { WishlistButton } from "@/components/wishlist-button";
import { useCart } from "@/lib/cart-store";
import { SITE } from "@/lib/seo";
import { toFa } from "@/lib/format";

const NAV = [
  { label: "محصولات", href: "#products" },
  { label: "برندها", href: "#brands" },
  { label: "راهنمای خرید", href: "#blog" },
  { label: "استعلام گوشی", href: "#used-phone" },
  { label: "سوالات", href: "#faq" },
  { label: "تماس", href: "#contact" },
];

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const openCart = useCart((s) => s.openCart);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors ${
        scrolled
          ? "border-border/60 ap-glass"
          : "border-transparent bg-background"
      }`}
    >
      {/* Top bar */}
      <div className="hidden border-b border-border/40 bg-primary/5 md:block">
        <div className="container mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5 text-primary" />
              {SITE.address.locality}، {SITE.address.street}
            </span>
            <span className="flex items-center gap-1">
              <Phone className="size-3.5 text-primary" />
              {toFa("031-66771234")}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-1 hover:text-foreground"
              aria-label="صفحه اینستاگرام ApplePlus — سی‌وچهل هزار دنبال‌کننده"
            >
              <Instagram className="size-3.5" aria-hidden="true" />
              {toFa("۳۴۰K")} دنبال‌کننده
            </a>
            <span className="text-emerald-600">● ارسال رایگان بالای ۱۰M تومان</span>
          </div>
          <LiveStats />
        </div>
      </div>

      <div className="container mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2" aria-label="خانه ApplePlus" title="خانه ApplePlus">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black" aria-hidden="true">
            A+
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-black tracking-tight">
              Apple<span className="text-accent">Plus</span>
            </span>
            <span className="text-[10px] text-muted-foreground">مرجع موبایل اصفهان</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
          <span className="sr-only">پیوندهای اصلی فروشگاه</span>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Search (desktop) */}
        <div className="hidden flex-1 max-w-xs items-center xl:flex" role="search">
          <SearchBar />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <WishlistButton />
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full"
            onClick={openCart}
            aria-label="سبد خرید"
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <Badge className="absolute -left-1 -top-1 size-5 rounded-full bg-accent p-0 text-[10px] text-accent-foreground">
                {toFa(count)}
              </Badge>
            )}
          </Button>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full lg:hidden"
                aria-label="منو"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-xs">
              <SheetHeader>
                <SheetTitle className="text-right">منوی ApplePlus</SheetTitle>
              </SheetHeader>
              <div className="mt-4 px-1" role="search">
                <SearchBar />
              </div>
              <nav className="mt-6 flex flex-col gap-1" aria-label="ناوبری موبایل">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-4 py-3 text-sm font-medium hover:bg-secondary"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
