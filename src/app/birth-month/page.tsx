import Link from "next/link";
import { CalendarHeart, Droplets, Gem, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { faNum, MONTH_TITLES, parseJson } from "@/lib/format";
import { Reveal } from "@/components/shared/reveal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "سنگ ماه تولد",
  description: "سنگ ماه تولدت را پیدا کن؛ برج، عنصر، خواص و سنگ‌های هماهنگ با هر ماه سال.",
};

type MonthCard = {
  id: string;
  slug: string;
  title: string;
  monthNo: number;
  zodiac: string;
  element: string;
  traits: string | null;
  stones: { slug: string; name: string; color: string; color2: string }[];
};

export default async function BirthMonthPage() {
  const months: MonthCard[] = await db.birthMonth.findMany({
    orderBy: { monthNo: "asc" },
    include: { stones: { select: { slug: true, name: true, color: true, color2: true } } },
  });

  return (
    <div className="pb-16">
      {/* هیرو */}
      <section className="relative overflow-hidden emerald-surface grain">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-6 lg:py-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
              <Gem className="h-3.5 w-3.5" />
              سنگ ماه تولد
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-4 text-[30px] font-black leading-snug text-cream sm:text-4xl lg:text-[44px]">
              سنگ ماه تولدت را <span className="gold-text">پیدا کن</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-8 text-cream/70 sm:text-[15px]">
              هر ماه سال با برج، عنصر و سنگ‌های مخصوص خودش آمده؛ روی ماه تولدت بزن تا سنگ‌های همراهت، خواصشان و
              محصولات هر سنگ را ببینی.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80">
                <CalendarHeart className="h-3.5 w-3.5 text-gold" />
                {faNum(months.length)} ماه سال شمسی
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/5 px-3.5 py-2 text-[12px] font-semibold text-cream/80">
                <Droplets className="h-3.5 w-3.5 text-gold" />
                از آتش تا هوا؛ برای هر عنصری سنگی هست
              </span>
            </div>
          </Reveal>
        </div>
        <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
      </section>

      {/* گرید ۱۲ ماه */}
      <section className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {months.map((m, i) => {
            const traits = parseJson<string[]>(m.traits, []);
            const monthTitle = MONTH_TITLES[m.monthNo - 1] ?? m.title;
            return (
              <Reveal key={m.id} delay={Math.min(i * 0.05, 0.35)} className="h-full">
                <Link
                  href={`/birth-month/${m.slug}`}
                  className="group flex h-full flex-col gap-4 rounded-3xl border border-border/60 bg-card p-5 stone-shadow hover-lift"
                  aria-label={`سنگ ماه تولد ${monthTitle}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-base font-black text-gold-foreground text-[#8a6d3a]">
                      {faNum(m.monthNo)}
                    </span>
                    <div className="flex flex-col items-end">
                      <h2 className="text-[17px] font-black text-foreground transition-colors group-hover:text-primary">
                        {monthTitle}
                      </h2>
                      <span className="mt-0.5 text-[11.5px] font-bold text-muted-foreground">برج {m.zodiac}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-border/60 bg-cream-deep px-3 py-1 text-[11.5px] font-bold text-foreground/80">
                      عنصر {m.element}
                    </span>
                    <div className="flex items-center">
                      {m.stones.map((s) => (
                        <span
                          key={s.slug}
                          title={s.name}
                          aria-label={s.name}
                          className="-me-2.5 h-8 w-8 rounded-full ring-2 ring-card transition-transform duration-300 group-hover:-translate-y-0.5 last:me-0"
                          style={{ background: `radial-gradient(circle at 35% 30%, ${s.color}, ${s.color2})` }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {traits.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10.5px] font-bold text-[#8a6d3a]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-bold text-primary transition-all group-hover:gap-2.5">
                    <Sparkles className="h-3.5 w-3.5 text-gold" />
                    سنگ‌های {monthTitle}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
