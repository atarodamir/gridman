import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ChevronLeft, Droplets, Gem, House, ShoppingBag, Sparkles, Star } from "lucide-react";
import { db } from "@/lib/db";
import { faNum, MONTH_TITLES, parseJson } from "@/lib/format";
import { ProductCard } from "@/components/shared/product-card";
import { Reveal } from "@/components/shared/reveal";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const month = await db.birthMonth.findUnique({ where: { slug }, select: { title: true, zodiac: true } });
  if (!month) return { title: "ماه پیدا نشد" };
  return {
    title: `سنگ ماه تولد ${month.title}`,
    description: `سنگ‌های ماه ${month.title} و برج ${month.zodiac}؛ خواص، چاکرا و محصولات هماهنگ با ماه تولدت در گالری سنگ آرا.`,
  };
}

export default async function BirthMonthDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const month = await db.birthMonth.findUnique({ where: { slug }, include: { stones: true } });
  if (!month) notFound();

  const products = await db.product.findMany({
    where: { isSample: false, stone: { birthMonths: { some: { slug } } } },
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }],
    take: 8,
    include: { stone: { select: { name: true } } },
  });

  const traits = parseJson<string[]>(month.traits, []);
  const monthTitle = MONTH_TITLES[month.monthNo - 1] ?? month.title;

  return (
    <div className="pb-16">
      {/* هیرو ماه */}
      <section className="relative overflow-hidden emerald-surface grain">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-14">
          <nav aria-label="مسیر صفحه" className="mb-6 flex flex-wrap items-center gap-1.5 text-[12.5px] text-cream/60">
            <Link href="/" className="flex items-center gap-1 transition-colors hover:text-gold">
              <House className="h-3.5 w-3.5" />
              خانه
            </Link>
            <ChevronLeft className="h-3.5 w-3.5" />
            <Link href="/birth-month" className="transition-colors hover:text-gold">
              سنگ ماه تولد
            </Link>
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="font-bold text-cream">{monthTitle}</span>
          </nav>

          <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
            <Reveal>
              <div className="relative mx-auto flex h-40 w-40 items-center justify-center lg:h-48 lg:w-48">
                <div className="absolute inset-0 rounded-full border border-gold/25" />
                <div className="absolute inset-3 rounded-full border border-cream/10" />
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(200,162,94,0.2),transparent_65%)] blur-lg" />
                <span className="flex h-28 w-28 items-center justify-center rounded-full border border-gold/40 bg-emerald-deep/80 text-4xl font-black text-gold shadow-2xl lg:h-36 lg:w-36">
                  {faNum(month.monthNo)}
                </span>
              </div>
            </Reveal>

            <div className="text-center lg:text-right">
              <Reveal delay={0.08}>
                <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-[12px] font-bold text-gold">
                    <Gem className="h-3.5 w-3.5" />
                    سنگ ماه تولد
                  </span>
                  <span className="rounded-full border border-cream/20 px-3.5 py-1.5 text-[12px] font-bold text-cream/85">
                    برج {month.zodiac}
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full border border-cream/20 px-3.5 py-1.5 text-[12px] font-bold text-cream/85">
                    <Droplets className="h-3.5 w-3.5 text-gold" />
                    عنصر {month.element}
                  </span>
                </div>
              </Reveal>
              <Reveal delay={0.14}>
                <h1 className="mt-4 text-[30px] font-black leading-snug text-cream sm:text-4xl">
                  سنگ‌های ماه <span className="gold-text">{monthTitle}</span>
                </h1>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-8 text-cream/75 lg:mx-0">{month.description}</p>
              </Reveal>
              <Reveal delay={0.26}>
                <div className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
                  {traits.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-[12px] font-bold text-gold"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
        <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
      </section>

      {/* سنگ‌های ماه */}
      <section className="mx-auto max-w-7xl px-4 pt-12 lg:px-6">
        <Reveal>
          <h2 className="text-xl font-extrabold text-foreground sm:text-2xl">
            سنگ‌های همراه متولدین {monthTitle}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">هر سنگ، چاکرا و انرژی مخصوص خودش را دارد؛ نزدیک‌ترین را برایت انتخاب کرده‌ایم.</p>
          <span className="mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
        </Reveal>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {month.stones.map((s, i) => (
            <Reveal key={s.id} delay={Math.min(i * 0.07, 0.3)} className="h-full">
              <div className="flex h-full flex-col gap-4 rounded-3xl border border-border/60 bg-card p-6 stone-shadow hover-lift sm:flex-row sm:items-center">
                <div className="flex items-center gap-4 sm:flex-col">
                  <span
                    aria-hidden
                    className="h-20 w-20 shrink-0 rounded-full shadow-inner ring-4 ring-cream-deep"
                    style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 text-center sm:text-right">
                  <h3 className="text-lg font-black text-foreground">{s.name}</h3>
                  <span className="mx-auto w-fit rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11.5px] font-bold text-[#8a6d3a] sm:mx-0 sm:w-fit">
                    {s.chakra}
                  </span>
                  <p className="line-clamp-3 text-[13px] leading-6 text-muted-foreground">{s.description}</p>
                  <Link
                    href={`/products?stone=${s.slug}`}
                    className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-[12.5px] font-extrabold text-primary-foreground shadow-lg transition-all hover:gap-3 hover:shadow-xl sm:mx-0 sm:w-fit"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    خرید محصولات این سنگ
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* محصولات مرتبط */}
      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
          <Reveal>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-foreground sm:text-2xl">
                  محصولات مرتبط با ماه {monthTitle}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  دستبند، رینگ و آویزهایی که با سنگ‌های ماه تولدت ساخته شده‌اند.
                </p>
                <span className="mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
              </div>
              <Link
                href={`/products?stone=${month.stones[0]?.slug ?? ""}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-all hover:gap-2.5 hover:border-primary/40 hover:text-primary"
              >
                مشاهده همه
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* پیشنهاد ماه‌های دیگر */}
      <section className="mx-auto max-w-7xl px-4 pt-14 lg:px-6">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/40 bg-gradient-to-b from-gold/10 to-card p-6 stone-shadow sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-gold-foreground">
                <Star className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-[16px] font-extrabold text-foreground sm:text-lg">ماه تولد یک دوستت را هم ببین</h2>
                <p className="mt-1 text-[13px] text-muted-foreground">هدیه‌ای که با سنگ ماه تولدش ساخته شود، همیشه در خاطر می‌ماند.</p>
              </div>
            </div>
            <Link
              href="/birth-month"
              className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary px-5 py-3 text-[13px] font-extrabold text-primary-foreground transition-all hover:gap-3"
            >
              <Sparkles className="h-4 w-4" />
              همه ماه‌های سال
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
