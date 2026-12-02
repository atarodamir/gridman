import Link from "next/link";
import { ArrowLeft, Clock, Gem, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { faNum } from "@/lib/format";
import { Reveal } from "@/components/shared/reveal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "شناسنامه سنگ‌ها",
  description: "مقالات و راهنمای سنگ‌های طبیعی؛ خواص، چاکراها، نگهداری و راهنمای خرید از گالری سنگ آرا.",
};

type ArticleCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string | null;
  readTime: number;
};

export default async function ArticlesPage() {
  const articles: ArticleCard[] = await db.article.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, title: true, excerpt: true, image: true, readTime: true },
  });

  return (
    <div className="pb-16">
      {/* هدر بخش */}
      <section className="relative overflow-hidden emerald-surface grain">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-6 lg:py-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
              <Gem className="h-3.5 w-3.5" />
              شناسنامه سنگ‌ها
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-4 text-[30px] font-black leading-snug text-cream sm:text-4xl lg:text-[44px]">
              هر سنگ یک <span className="gold-text">شناسنامه</span> داره
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-8 text-cream/70 sm:text-[15px]">
              قبل از انتخاب، سنگ را بشناس؛ خواص، چاکرای مرتبط، نکات نگهداری و راهنمای خرید را اینجا برایت نوشته‌ایم
              تا انتخابی آگاهانه و از روی علاقه داشته باشی.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                نوشته‌شده توسط کارشناسان گالری
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80">
                <Clock className="h-3.5 w-3.5 text-gold" />
                {faNum(articles.length)} مقاله تخصصی
              </span>
            </div>
          </Reveal>
        </div>
        <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
      </section>

      {/* گرید مقاله‌ها */}
      <section className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.id} delay={Math.min(i * 0.06, 0.3)} className="h-full">
              <Link
                href={`/articles/${a.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card stone-shadow hover-lift"
                aria-label={a.title}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-cream-deep">
                  { }
                  <img
                    src={a.image ?? "/images/a-workshop.png"}
                    alt={a.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                    <Clock className="h-3 w-3" />
                    {faNum(a.readTime)} دقیقه مطالعه
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-5">
                  <h2 className="text-[16px] font-extrabold leading-7 text-foreground transition-colors group-hover:text-primary">
                    {a.title}
                  </h2>
                  <p className="line-clamp-3 text-[13px] leading-6 text-muted-foreground">{a.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[12.5px] font-bold text-primary transition-all group-hover:gap-2.5">
                    خواندن شناسنامه کامل
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {articles.length === 0 && (
          <p className="rounded-3xl border border-border/60 bg-card p-10 text-center text-sm text-muted-foreground">
            هنوز مقاله‌ای منتشر نشده است؛ به‌زودی شناسنامه سنگ‌ها را اینجا بخوان.
          </p>
        )}
      </section>
    </div>
  );
}
