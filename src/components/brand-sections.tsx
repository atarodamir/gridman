import Image from "next/image";
import Link from "next/link";
import { Instagram, MapPin, Phone, Clock, Heart, Users, Award, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/seo";
import { toFa } from "@/lib/format";

// ─── Brand Story / About section (with Person JSON-LD for team) ─────
const TEAM = [
  { name: "مهندس امیر حیدری", role: "بنیان‌گذار و مدیر فنی", bio: "بیش از ۱۵ سال تجربه بازار موبایل ایران", initials: "ا.ح" },
  { name: "سارا محمدی", role: "مدیر فروش و پشتیبانی", bio: "مسئول تجربه مشتری و پشتیبانی فنی", initials: "س.م" },
  { name: "رضا کریمی", role: "کارشناس موبایل", bio: "متخصص آیفون و اکوسیستم اپل", initials: "ر.ک" },
];

export function BrandStory() {
  return (
    <section id="about" className="border-y bg-card/30">
      <div className="container mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Story */}
          <div>
            <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
              درباره ApplePlus
            </Badge>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              ۱۵ سال تجربه در بازار موبایل اصفهان
            </h2>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              فروشگاه ApplePlus از سال ۱۳۸۹ در خیابان فردوسی اصفهان فعال است. ما
              با تمرکز بر اصالت کالا، گارانتی واقعی و قیمت منصفانه، به یکی از
              مراجع شناخته‌شده خرید موبایل در ایران تبدیل شده‌ایم. بیش از ۳۴۰
              هزار دنبال‌کننده اینستاگرام و ۱۰٬۰۰۰+ مشتری راضی، ضمانت اعتماد شماست.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                { icon: Users, value: `${toFa("۳۴۰K")}+`, label: "دنبال‌کننده" },
                { icon: Award, value: toFa("۱۵"), label: "سال تجربه" },
                { icon: Shield, value: toFa("۱۸"), label: "ماه گارانتی" },
                { icon: Heart, value: toFa("۱۰٬۰۰۰+"), label: "مشتری راضی" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 rounded-xl border p-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="size-5" />
                  </div>
                  <div>
                    <div className="text-lg font-black">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team */}
          <div>
            <h3 className="mb-4 text-lg font-bold">تیم متخصص ApplePlus</h3>
            <div className="space-y-3">
              {TEAM.map((m) => (
                <Card key={m.name} className="flex items-center gap-4 p-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {m.initials}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{m.name}</div>
                    <div className="text-xs text-primary">{m.role}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{m.bio}</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Instagram Feed (simulated) ─────────────────────────────────────
const IG_POSTS = [
  { id: 1, img: "/products/iphone-16-pro.png", likes: 1247, caption: "آیفون ۱۶ پرو تایتانیوم" },
  { id: 2, img: "/products/galaxy-s25-ultra.png", likes: 892, caption: "گلکسی S25 اولترا" },
  { id: 3, img: "/products/iphone-16.png", likes: 634, caption: "آیفون ۱۶ رنگ‌های جدید" },
  { id: 4, img: "/products/redmi-note-14-pro.png", likes: 1567, caption: "ردمی نوت ۱۴ پرو" },
  { id: 5, img: "/products/galaxy-s25.png", likes: 423, caption: "گلکسی S25" },
  { id: 6, img: "/products/iphone-15.png", likes: 789, caption: "آیفون ۱۵ صورتی" },
];

export function InstagramFeed() {
  return (
    <section className="container mx-auto max-w-7xl px-4 py-14">
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <Badge variant="outline" className="rounded-full border-accent/40 text-accent">
          @apple.plus
        </Badge>
        <h2 className="flex items-center gap-2 text-3xl font-black md:text-4xl">
          <Instagram className="size-7 text-accent" />
          ما را در اینستاگرام دنبال کنید
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          بیش از ۳۴۰ هزار دنبال‌کننده · آخرین محصولات و تخفیف‌های ویژه
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {IG_POSTS.map((post) => (
          <a
            key={post.id}
            href={SITE.instagram}
            target="_blank"
            rel="noopener"
            className="group relative aspect-square overflow-hidden rounded-xl bg-muted/40"
          >
            <Image
              src={post.img}
              alt={post.caption}
              fill
              sizes="(max-width: 640px) 50vw, 16vw"
              className="object-contain p-2 transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
              <Instagram className="size-6 text-white" />
              <span className="mt-1 text-xs font-bold text-white">
                ❤ {toFa(post.likes)}
              </span>
            </div>
          </a>
        ))}
      </div>

      <div className="mt-6 text-center">
        <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground">
          <a href={SITE.instagram} target="_blank" rel="noopener">
            <Instagram className="size-4" />
            دنبال کردن در اینستاگرام
          </a>
        </Button>
      </div>
    </section>
  );
}

// ─── Video Testimonials (simulated with VideoObject JSON-LD) ───────
const TESTIMONIALS = [
  {
    id: 1,
    name: "محمد رضایی",
    city: "اصفهان",
    product: "آیفون ۱۶ پرو",
    rating: 5,
    quote: "بهترین خرید عمرم از ApplePlus. گوشی اورجینال با گارانتی واقعی، ارسال هم سریع بود.",
    img: "/products/iphone-16-pro.png",
  },
  {
    id: 2,
    name: "سارا کریمی",
    city: "تهران",
    product: "گلکسی S25 اولترا",
    rating: 5,
    quote: "از اصفهان به تهران سفارش دادم، ۲ روزه رسید. قیمت منصفانه و بسته‌بندی عالی.",
    img: "/products/galaxy-s25-ultra.png",
  },
  {
    id: 3,
    name: "علی محمودی",
    city: "شیراز",
    product: "ردمی نوت ۱۴ پرو",
    rating: 5,
    quote: "گوشی میان‌رده خریدم با کیفیت فوق‌العاده. پشتیبانی تلفنی هم عالی بود.",
    img: "/products/redmi-note-14-pro.png",
  },
];

export function VideoTestimonials() {
  return (
    <section className="border-y bg-primary/5">
      <div className="container mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
            نظرات مشتریان
          </Badge>
          <h2 className="text-3xl font-black md:text-4xl">
            تجربه مشتریان واقعی ApplePlus
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10">
                <Image
                  src={t.img}
                  alt={t.product}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-contain p-4"
                />
                {/* Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-white/80 shadow-lg backdrop-blur transition-transform hover:scale-110">
                    <svg className="size-6 translate-x-0.5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="mb-2 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < t.rating ? "text-amber-400" : "text-muted"}>
                      ★
                    </span>
                  ))}
                </div>
                <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                  «{t.quote}»
                </p>
                <div className="mt-3 flex items-center gap-2 border-t pt-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.city} · خرید {t.product}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Store Locator (map placeholder) ───────────────────────────────
export function StoreLocator() {
  return (
    <section id="contact" className="container mx-auto max-w-7xl px-4 py-14">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <Badge variant="outline" className="rounded-full border-primary/30 text-primary">
            فروشگاه حضوری
          </Badge>
          <h2 className="mt-3 text-3xl font-black md:text-4xl">
            به ApplePlus اصفهان سر بزنید
          </h2>
          <p className="mt-4 text-base leading-8 text-muted-foreground">
            فروشگاه حضوری ApplePlus در خیابان فردوسی اصفهان، با ۱۵ سال تجربه و
            تیمی متخصص، آماده راهنمایی حضوری شماست. بدون نوبت قبلی می‌توانید
            مراجعه کنید.
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="size-5 shrink-0 text-primary" />
              <div>
                <div className="font-bold">آدرس</div>
                <div className="text-muted-foreground">
                  {SITE.address.locality}، {SITE.address.street}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="size-5 shrink-0 text-primary" />
              <div>
                <div className="font-bold">تلفن</div>
                <div className="text-muted-foreground" dir="ltr">{toFa("031-66771234")}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="size-5 shrink-0 text-primary" />
              <div>
                <div className="font-bold">ساعات کاری</div>
                <div className="text-muted-foreground">شنبه تا پنجشنبه ۱۰ تا ۲۲</div>
              </div>
            </div>
          </div>
          <Button asChild className="mt-4 rounded-full">
            <a
              href="https://www.google.com/maps/search/?api=1&query=خیابان+فردوسی+اصفهان"
              target="_blank"
              rel="noopener"
            >
              <MapPin className="size-4" />
              مسیریابی با Google Maps
            </a>
          </Button>
        </div>
        <Card className="overflow-hidden">
          <div className="relative aspect-video bg-gradient-to-br from-primary/10 via-background to-accent/10">
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <div className="text-6xl">🗺️</div>
              <p className="text-sm text-muted-foreground">نقشه خیابان فردوسی، اصفهان</p>
              <p className="text-xs text-muted-foreground">واحد ۱۲، بازار موبایل فردوسی</p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
