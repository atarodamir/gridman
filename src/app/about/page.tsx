import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Clock,
  Gem,
  Hammer,
  HandHeart,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { faNum } from "@/lib/format";
import { Reveal } from "@/components/shared/reveal";

export const metadata = {
  title: "درباره ما",
  description: "داستان کارگاه سنگ آرا؛ از انتخاب مهره در معدن تا دستبافی دست‌ساز که به مچ دست تو می‌رسد.",
};

const STORY = [
  "سنگ آرا با یک باور ساده شروع شد: سنگ طبیعی فقط یک زیور نیست؛ یک همراه است. سنگی که میلیون‌ها سال زیر زمین شکل گرفته، وقتی به دست تو می‌رسد باید بداند از کجا آمده و با چه دقتی انتخاب شده. برای همین ما مسیر هر مهره را از لحظه انتخاب در کارگاه تا لحظه بافت، ثبت می‌کنیم.",
  "هر روز صبح، همکاران ما مهره‌ها را یکی‌یکی زیر نور می‌گیرند؛ رنگ، ترک، تراش و درخشش هر سنگ را بررسی می‌کنند و هر مهره‌ای که استاندارد کارگاه را پاس نکند، به جعبه‌ای جدا می‌رود تا هرگز به دست مشتری نرسد. این درجه‌بندی دستی شاید کار ما را کندتر از بقیه کرده، اما همان چیزی است که اسم ما را معتبر نگه داشته است.",
  "ما به هر سفارش یک شناسنامه سنگ می‌دهیم؛ برگه‌ای که نوع سنگ، خاصیت، چاکرای مرتبط و نکات نگهداری‌اش را با خط خوانا می‌نویسیم. اگر روزی خواستی بدانی روی مچت چه داری، کافی است به همان برگه نگاه کنی؛ سنگ تو داستان خودش را دارد.",
  "دستبندهای سنگ آرا نه چینی هستند و نه تزریقی؛ با نخ ظریف و دست‌های هنرمند، مهره‌به‌مهره بافته می‌شوند. گره‌ها طوری زده می‌شوند که دستبند سال‌ها دوام بیاورد و کش‌بندی آن برای هر سایز مچ، جداگانه تنظیم می‌شود. اگر طراحی خاصی در سر داری، زیورآلات‌ساز آنلاین ما همان لحظه به تو اجازه می‌دهد هنرمند باشی.",
  "امروز گالری ما در تهران و بازار بزرگ، میزبان صدها دوست قدیمی و تازه هر روز است؛ از نوجوانی که اولین دستبندش را می‌خرد تا مادربزرگی که برای نوه‌اش مهره ماه تولد انتخاب می‌کند. ما اینجا هستیم تا سفر یک سنگ، از دل معدن تا مچ دست تو، همیشه با صداقت و دقت همراه باشد.",
];

const STATS = [
  { icon: Gem, value: 33, suffix: "نوع", label: "سنگ طبیعی شناسنامه‌دار" },
  { icon: Package, value: 52, suffix: "محصول", label: "محصول فعال در گالری" },
  { icon: Users, value: 12, suffix: "هزار", label: "مشتری همراه ما" },
  { icon: ShieldCheck, value: 7, suffix: "روز", label: "ضمانت بازگشت کالا" },
];

const BRANCHES = [
  {
    title: "شعبه تک‌فروشی تهران",
    address: "بزرگراه ستاری شمال، مجتمع تجاری کوروش، طبقه ۱+، واحد ۱۰",
  },
  {
    title: "شعبه پخش عمده (بازار بزرگ)",
    address: "ناصرخسرو، کوچه مروی، پاساژ رضا، طبقه همکف، واحد ۱۳۷",
  },
  {
    title: "شعبه دوم پخش عمده",
    address: "ناصرخسرو، کوچه مروی، پاساژ رضا، طبقه اول، واحد ۱۷۳",
  },
  {
    title: "دفتر مرکزی",
    address: "تهران، شهرک اکباتان، خیابان نفیسی",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-16">
      {/* هیرو */}
      <section className="relative overflow-hidden emerald-surface grain">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center lg:px-6 lg:py-20">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
              <HandHeart className="h-3.5 w-3.5" />
              درباره سنگ آرا
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-4 text-[32px] font-black leading-[1.3] text-cream sm:text-5xl lg:text-[52px]">
              از معدن تا <span className="gold-text">مچ دست تو</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-5 max-w-2xl text-[14px] leading-8 text-cream/75 sm:text-[15px]">
              داستان ما داستان سنگ‌هاست؛ سنگ‌هایی که با صبر زمین شکل گرفته‌اند و با دقت دست‌های ما، مهره‌به‌مهره راهی
              خانه تو می‌شوند.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              {[
                { icon: Hammer, label: "کارگاه دست‌ساز" },
                { icon: Award, label: "درجه‌بندی دستی مهره" },
                { icon: Gem, label: "شناسنامه سنگ" },
              ].map((c) => (
                <span
                  key={c.label}
                  className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80"
                >
                  <c.icon className="h-3.5 w-3.5 text-gold" />
                  {c.label}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
      </section>

      {/* داستان برند */}
      <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow sm:p-10">
            <Reveal>
              <h2 className="text-2xl font-black text-foreground sm:text-[28px]">قصه کارگاه سنگ آرا</h2>
              <span className="mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
            </Reveal>
            <div className="mt-6 flex flex-col gap-5">
              {STORY.map((p, i) => (
                <Reveal key={i} delay={Math.min(i * 0.05, 0.3)}>
                  <p className="text-[14.5px] leading-9 text-foreground/80">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.1} className="h-full">
            <div className="relative h-full min-h-72 overflow-hidden rounded-[2rem] stone-shadow">
              <img
                src="/images/a-workshop.png"
                alt="کارگاه دست‌ساز سنگ آرا"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b332d]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 rounded-2xl border border-cream/15 bg-emerald-deep/70 px-5 py-4 text-cream backdrop-blur">
                <p className="text-[13.5px] font-extrabold">مهره‌به‌مهره، با دست</p>
                <p className="mt-1.5 text-[12px] leading-6 text-cream/70">
                  هر گره، هر رنگ‌بندی و هر بسته‌بندی در کارگاه خودمان انجام می‌شود.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* آمار */}
      <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal
              key={s.label}
              delay={Math.min(i * 0.08, 0.35)}
              className="h-full"
            >
              <div className="flex h-full flex-col items-center gap-2 rounded-3xl border border-border/60 bg-card p-6 text-center stone-shadow hover-lift">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-gold">
                  <s.icon className="h-6 w-6" />
                </span>
                <p className="text-3xl font-black text-primary lg:text-4xl">
                  {faNum(s.value)}
                  <span className="mr-1.5 text-base font-extrabold text-[#8a6d3a]">{s.suffix}</span>
                </p>
                <p className="text-[12.5px] font-bold leading-6 text-muted-foreground">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* شعبه‌ها */}
      <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
        <Reveal>
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-black text-foreground sm:text-[28px]">شعبه‌های سنگ آرا</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              برای دیدن سنگ‌ها از نزدیک، مهمان ما باش؛ در بازار بزرگ تهران یا مجتمع کوروش.
            </p>
            <span className="mx-auto mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {BRANCHES.map((b, i) => (
            <Reveal key={b.title} delay={Math.min(i * 0.06, 0.3)} className="h-full">
              <div className="flex h-full flex-col gap-3 rounded-3xl border border-border/60 bg-card p-6 stone-shadow hover-lift">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <h3 className="text-[15px] font-extrabold text-foreground">{b.title}</h3>
                </div>
                <p className="text-[13px] leading-7 text-muted-foreground">{b.address}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <a
                    href="tel:02144636169"
                    className="flex items-center gap-1.5 rounded-full border border-border/60 bg-cream-deep px-3.5 py-2 text-[12px] font-bold text-foreground transition-colors hover:border-gold/50 hover:text-[#8a6d3a]"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold" />
                    <span dir="ltr" className="font-num">02144636169</span>
                  </a>
                  <a
                    href="tel:09122281192"
                    className="flex items-center gap-1.5 rounded-full border border-border/60 bg-cream-deep px-3.5 py-2 text-[12px] font-bold text-foreground transition-colors hover:border-gold/50 hover:text-[#8a6d3a]"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold" />
                    <span dir="ltr" className="font-num">09122281192</span>
                  </a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-[12px] text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-gold" />
            شنبه تا پنجشنبه، ساعت پاسخگویی شعبه‌ها: ۹ صبح تا ۸ شب
          </p>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-10 text-center text-cream sm:px-10 sm:py-12">
            <div className="relative z-10 mx-auto max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                زیورآلات‌ساز آنلاین
              </span>
              <h2 className="mt-4 text-2xl font-black leading-relaxed sm:text-3xl">
                حالا نوبت سنگ توست؛ خودت بچین، ما ببافیم
              </h2>
              <p className="mt-3 text-[13.5px] leading-7 text-cream/70">
                مهره‌های درجه‌یک را روی بوم طراحی بچین، بند و سایز را انتخاب کن؛ دستبند اختصاصی‌ات را با شناسنامه سنگ
                برایت می‌بافیم.
              </p>
              <Link
                href="/bracelet-builder"
                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-extrabold text-gold-foreground shadow-lg shadow-gold/20 transition-all hover:gap-3 hover:shadow-xl"
              >
                شروع طراحی دستبند
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
