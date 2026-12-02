import { Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { Reveal } from "@/components/shared/reveal";
import { StoneExplorer, type StoneExplorerItem } from "@/components/properties/stone-explorer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "خواص سنگ‌ها",
  description: "ابَر خواص سنگ‌های طبیعی و شناسنامه کامل هر سنگ؛ آرامش، عشق، ثروت، محافظت و بیشتر.",
};

export default async function PropertiesPage() {
  const [properties, stoneRows] = await Promise.all([
    db.property.findMany({ orderBy: { title: "asc" } }),
    db.stone.findMany({
      orderBy: { name: "asc" },
      include: { birthMonths: { select: { slug: true, title: true } } },
    }),
  ]);

  const stones: StoneExplorerItem[] = stoneRows.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    color: s.color,
    color2: s.color2,
    chakra: s.chakra,
    description: s.description,
    birthMonths: s.birthMonths,
  }));

  return (
    <div className="pb-16">
      {/* هدر بخش */}
      <section className="relative overflow-hidden emerald-surface grain">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-6 lg:py-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
              <Sparkles className="h-3.5 w-3.5" />
              خواص سنگ‌ها
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-4 text-[30px] font-black leading-snug text-cream sm:text-4xl lg:text-[44px]">
              حال و هوای امروزت <span className="gold-text">چه رنگی است؟</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-8 text-cream/70 sm:text-[15px]">
              هر سنگ طبیعی، خواص و انرژی ویژه‌ای دارد. یک خاصیت انتخاب کن تا محصولات هماهنگ با آن را ببینی، یا بین
              شناسنامه کامل سنگ‌ها جستجو کن.
            </p>
          </Reveal>
        </div>
        <div className="h-8 bg-background" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0", transform: "scale(1.02)" }} />
      </section>

      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        {/* بخش الف: ابر خواص */}
        <section aria-label="ابَر خواص سنگ‌ها" className="pt-12">
          <Reveal>
            <div className="rounded-[2rem] border border-border/60 bg-card p-6 stone-shadow sm:p-10">
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-black text-foreground sm:text-[28px]">سنگی که دنبالش هستی، از اینجا شروع می‌شود</h2>
                <p className="mt-2 text-sm text-muted-foreground">حال و هوای امروزت چیست؟ یک خاصیت انتخاب کن.</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                {properties.map((p, i) => (
                  <Reveal key={p.id} delay={Math.min(i * 0.02, 0.4)}>
                    <a
                      href={`/products?property=${p.slug}`}
                      className={`inline-block rounded-full border px-4 py-2 text-[13px] font-bold transition-all hover:-translate-y-0.5 hover:shadow-md ${
                        i % 3 === 0
                          ? "border-gold/50 bg-gold/10 text-[#8a6d3a] hover:bg-gold/20"
                          : i % 3 === 1
                            ? "border-border bg-cream-deep text-foreground hover:border-primary/40 hover:text-primary"
                            : "border-primary/30 bg-accent text-primary hover:bg-accent/80"
                      }`}
                    >
                      {p.title}
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* بخش ب: شناسنامه و جستجوی سنگ‌ها */}
        <section aria-label="شناسنامه سنگ‌ها" className="pt-14">
          <Reveal>
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-black text-foreground sm:text-[28px]">شناسنامه سنگ‌های گالری</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                رنگ، چاکرا و ماه تولد هر سنگ را ببین؛ نام سنگ را جستجو کن تا سریع پیدایش کنی.
              </p>
              <span className="mx-auto mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
            </div>
          </Reveal>

          <StoneExplorer stones={stones} />
        </section>
      </div>
    </div>
  );
}
