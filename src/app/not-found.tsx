/**
 * 404 page (Next.js App Router). Apple-inspired minimal design with
 * a prominent logo mark, big "404" hero number, and a single CTA
 * back to home.
 */
import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/seo";
import { toFa } from "@/lib/format";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-8 px-4 py-20 text-center">
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-2"
        aria-label="خانه ApplePlus"
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-xl font-black text-primary-foreground">
          A+
        </span>
        <span className="text-2xl font-black tracking-tight">
          Apple<span className="text-accent">Plus</span>
        </span>
      </Link>

      {/* Big 404 hero */}
      <div className="flex flex-col items-center gap-2">
        <span className="ap-gradient-text text-7xl font-black tracking-tighter md:text-9xl">
          ۴۰۴
        </span>
        <h1 className="text-2xl font-black md:text-3xl">صفحه یافت نشد</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          آدرسی که وارد کردید پیدا نشد. ممکن است صفحه حذف شده باشد یا آدرس
          اشتباه تایپ شده باشد.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="rounded-full">
          <Link href="/">
            <Home className="size-4" />
            بازگشت به خانه
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="rounded-full">
          <Link href="/#products">
            <Search className="size-4" />
            مشاهده محصولات
          </Link>
        </Button>
      </div>

      {/* Helper line */}
      <p className="text-xs text-muted-foreground">
        یا با پشتیبانی تماس بگیرید:{" "}
        <a
          href={`tel:${SITE.phone}`}
          className="font-bold text-primary hover:underline"
          dir="ltr"
        >
          {toFa("031-66771234")}
        </a>
      </p>
    </div>
  );
}
