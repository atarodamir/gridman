import Link from "next/link";
import { Instagram, Phone, MapPin, ShieldCheck, Mail } from "lucide-react";
import { SITE } from "@/lib/seo";
import { toFa } from "@/lib/format";

const columns = [
  {
    title: "محصولات",
    links: [
      { label: "گوشی پرچم‌دار", href: "#products" },
      { label: "گوشی میان‌رده", href: "#products" },
      { label: "برند Apple", href: "#brands" },
      { label: "برند Samsung", href: "#brands" },
      { label: "برند Xiaomi", href: "#brands" },
    ],
  },
  {
    title: "خدمات",
    links: [
      { label: "استعلام قیمت گوشی", href: "#used-phone" },
      { label: "راهنمای خرید", href: "#blog" },
      { label: "سوالات متداول", href: "#faq" },
      { label: "تماس با ما", href: "#contact" },
    ],
  },
  {
    title: "اطلاعات",
    links: [
      { label: "شرایط گارانتی", href: "#faq" },
      { label: "ارسال و مرجوعی", href: "#faq" },
      { label: "حریم خصوصی", href: "#contact" },
      { label: "قوانین فروش", href: "#contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-card/50">
      {/* Trust strip */}
      <div className="border-b border-border/40">
        <div className="container mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "ضمانت اصالت", text: "همه گوشی‌ها اورجینال" },
            { icon: ShieldCheck, title: "گارانتی ۱۸ ماهه", text: "شرکتی و معتبر" },
            { icon: ShieldCheck, title: "ارسال رایگان", text: "سراسر ایران" },
            { icon: ShieldCheck, title: "۷ روز مهلت تست", text: "بدون شرط مرجوعی" },
          ].map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <t.icon className="size-5" />
              </div>
              <div>
                <div className="text-sm font-bold">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div className="container mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-5">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black">
              A+
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tight">
                Apple<span className="text-accent">Plus</span>
              </span>
              <span className="text-xs text-muted-foreground">{SITE.tagline}</span>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
            {SITE.description}
          </p>
          <div className="mt-5 flex flex-col gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              {SITE.address.locality}، {SITE.address.street}
            </span>
            <span className="flex items-center gap-2">
              <Phone className="size-4 text-primary" />
              {toFa("031-66771234")}
            </span>
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 hover:text-foreground"
            >
              <Instagram className="size-4 text-primary" />
              instagram.com/apple.plus
            </a>
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-sm font-bold">{col.title}</h3>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border/40">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground md:flex-row">
          <p>
            © {toFa("۱۴۰۴")} {SITE.name}. تمامی حقوق محفوظ است.
          </p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 rounded-md border border-border/60 px-2 py-1">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              دارای نماد اعتماد الکترونیکی (اینماد)
            </span>
            <span className="rounded-md border border-border/60 px-2 py-1">
              ثبت ساماندهی
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
