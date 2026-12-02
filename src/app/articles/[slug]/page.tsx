import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ChevronLeft, Clock, Gem, House, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { faNum } from "@/lib/format";
import { MarkdownContent } from "@/components/shared/markdown";
import { Reveal } from "@/components/shared/reveal";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

async function getArticle(slug: string) {
  return db.article.findUnique({ where: { slug } });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "مقاله پیدا نشد" };
  return { title: article.title, description: article.excerpt };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const related = await db.article.findMany({
    where: { slug: { not: slug } },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: { id: true, slug: true, title: true, image: true, readTime: true },
  });

  return (
    <div className="pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-8 lg:px-6">
        {/* بردکرامب */}
        <nav aria-label="مسیر صفحه" className="mb-6 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Link href="/" className="flex items-center gap-1 transition-colors hover:text-primary">
            <House className="h-3.5 w-3.5" />
            خانه
          </Link>
          <ChevronLeft className="h-3.5 w-3.5" />
          <Link href="/articles" className="transition-colors hover:text-primary">
            شناسنامه سنگ‌ها
          </Link>
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="font-bold text-foreground">{article.title}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          {/* بدنه مقاله */}
          <article>
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] bg-cream-deep stone-shadow">
                <div className="aspect-[16/8] w-full">
                  { }
                  <img
                    src={article.image ?? "/images/a-workshop.png"}
                    alt={article.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-[12px] font-bold text-white backdrop-blur">
                  <Clock className="h-3.5 w-3.5" />
                  {faNum(article.readTime)} دقیقه مطالعه
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-7 text-2xl font-black leading-[1.5] text-foreground sm:text-[30px] lg:text-[34px]">
                {article.title}
              </h1>
              <div className="mt-4 h-[3px] w-16 rounded-full bg-gradient-to-l from-gold to-gold/20" />
              <p className="mt-5 rounded-2xl border border-gold/30 bg-gold/10 px-5 py-4 text-[14px] leading-7 text-foreground/85">
                {article.excerpt}
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-6">
                <MarkdownContent content={article.content} />
              </div>
            </Reveal>

            <Reveal>
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl emerald-surface grain p-6 text-cream">
                <div>
                  <p className="text-[15px] font-extrabold">دنبال سنگی که بهش خوردیم؟</p>
                  <p className="mt-1.5 text-[13px] text-cream/70">در گالری سنگ آرا، همین سنگ‌ها با شناسنامه کامل منتظرت هستند.</p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/products"
                    className="flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-[13px] font-extrabold text-gold-foreground shadow-lg transition-all hover:gap-3"
                  >
                    مشاهده محصولات
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/bracelet-builder"
                    className="flex items-center gap-2 rounded-full border border-cream/25 px-5 py-3 text-[13px] font-extrabold text-cream transition-colors hover:border-gold/60 hover:text-gold"
                  >
                    ساخت دستبند اختصاصی
                  </Link>
                </div>
              </div>
            </Reveal>
          </article>

          {/* سایدبار چسبان */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <Reveal>
              <div className="rounded-3xl border border-border/60 bg-card p-5 stone-shadow">
                <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-foreground">
                  <Gem className="h-4 w-4 text-gold" />
                  شناسنامه این مقاله
                </h2>
                <div className="mt-4 flex flex-col gap-2.5 text-[13px]">
                  <div className="flex items-center justify-between rounded-xl bg-cream-deep px-3.5 py-2.5">
                    <span className="text-muted-foreground">زمان مطالعه</span>
                    <span className="flex items-center gap-1.5 font-bold text-foreground">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      {faNum(article.readTime)} دقیقه
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-cream-deep px-3.5 py-2.5">
                    <span className="text-muted-foreground">مجموعه</span>
                    <span className="font-bold text-foreground">شناسنامه سنگ‌ها</span>
                  </div>
                  <Link
                    href="/articles"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-border/60 px-3.5 py-2.5 text-[12.5px] font-bold text-primary transition-all hover:gap-2.5 hover:border-primary/40"
                  >
                    همه مقاله‌های گالری
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="rounded-3xl border border-border/60 bg-card p-5 stone-shadow">
                <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-foreground">
                  <Sparkles className="h-4 w-4 text-gold" />
                  مقاله‌های مرتبط
                </h2>
                <div className="mt-4 flex flex-col gap-3">
                  {related.map((r) => (
                    <Link
                      key={r.id}
                      href={`/articles/${r.slug}`}
                      className="group flex items-center gap-3 rounded-2xl border border-border/50 bg-background/60 p-2.5 transition-all hover:border-gold/50 hover:bg-cream-deep"
                    >
                      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-deep">
                        { }
                        <img
                          src={r.image ?? "/images/a-workshop.png"}
                          alt={r.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="line-clamp-2 text-[12.5px] font-extrabold leading-5 text-foreground transition-colors group-hover:text-primary">
                          {r.title}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {faNum(r.readTime)} دقیقه
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </div>
  );
}
