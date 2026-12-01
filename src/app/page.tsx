import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";
import { Hero } from "@/components/home/hero";
import { FeaturesStrip } from "@/components/home/features-strip";
import { QuickCategories } from "@/components/home/quick-categories";
import { BirthstoneWheel } from "@/components/home/birthstone-wheel";
import { PropertiesCloud } from "@/components/home/properties-cloud";
import { BuilderTeaser } from "@/components/home/builder-teaser";
import { StoneIdSection, FaqSection } from "@/components/home/stone-id";
import { ProductRail } from "@/components/home/product-rail";
import { SamplesRail } from "@/components/home/samples-rail";
import { RingSizer } from "@/components/home/ring-sizer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [quickCats, rollers, rings, samples, newArrivals, birthMonths, properties, articles, faqs, moreRings] =
    await Promise.all([
      db.category.findMany({ where: { isQuick: true }, orderBy: { order: "asc" } }),
      db.product.findMany({
        where: { isSample: false, OR: [{ title: { contains: "گواشا" } }, { title: { contains: "رولر" } }] },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
        take: 12,
        include: { stone: { select: { name: true } } },
      }),
      db.product.findMany({
        where: { isSample: false, category: { slug: "ring-stone" } },
        orderBy: { soldCount: "desc" },
        take: 10,
        include: { stone: { select: { name: true } } },
      }),
      db.product.findMany({
        where: { isSample: true, designConfig: { not: null } },
        orderBy: { soldCount: "asc" },
        take: 12,
      }),
      db.product.findMany({
        where: { isNew: true, isSample: false },
        orderBy: { createdAt: "desc" },
        take: 12,
        include: { stone: { select: { name: true } } },
      }),
      db.birthMonth.findMany({
        orderBy: { monthNo: "asc" },
        include: { stones: { select: { slug: true, name: true, color: true, color2: true, chakra: true } } },
      }),
      db.property.findMany({ orderBy: { title: "asc" } }),
      db.article.findMany({ orderBy: { createdAt: "asc" }, take: 4 }),
      db.faq.findMany({ orderBy: { order: "asc" } }),
      db.product.findMany({
        where: { isSample: false, category: { slug: "ring-stone" } },
        orderBy: { soldCount: "asc" },
        take: 4,
        include: { stone: { select: { name: true } } },
      }),
    ]);

  void moreRings;

  return (
    <>
      <Hero />
      <FeaturesStrip />
      <QuickCategories categories={quickCats} />
      <ProductRail
        title="رولر و گواشا"
        subtitle="مراقبت پوست با سنگ‌های طبیعی؛ خنک، آرام و مؤثر"
        products={rollers}
        moreHref="/products?category=massage-stone"
      />
      <section className="mx-auto max-w-7xl px-4 pb-12 lg:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-[380px_1fr]">
          <div className="order-2 lg:order-1 lg:sticky lg:top-24">
            <div className="rounded-[2rem] border border-gold/40 bg-gradient-to-b from-gold/10 to-card p-6 stone-shadow">
              <RingSizer />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <ProductRail
              title="رینگ‌های سنگی"
              subtitle="رینگ تمام‌سنگ تراش‌خورده از یکپارچه سنگ طبیعی"
              products={rings}
              moreHref="/products?category=ring-stone"
              embedded
            />
          </div>
        </div>
      </section>
      <BirthstoneWheel months={birthMonths} />
      <PropertiesCloud properties={properties} />
      <StoneIdSection articles={articles} />
      <BuilderTeaser />
      <SamplesRail samples={samples.map((s) => ({ ...s, design: parseJson(s.designConfig, null) }))} />
      <ProductRail
        title="تازه‌های گالری"
        subtitle="جدیدترین سنگ‌ها و زیورآلاتی که به گالری رسیدند"
        products={newArrivals}
        moreHref="/products?sort=newest"
      />
      <FaqSection faqs={faqs} />
    </>
  );
}
