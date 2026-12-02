import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";

export async function GET() {
  try {
    const [
      quickCats,
      rollers,
      rings,
      samples,
      newArrivals,
      birthMonths,
      properties,
      articles,
      faqs,
      stones,
    ] = await Promise.all([
      db.category.findMany({ where: { isQuick: true }, orderBy: { order: "asc" } }),
      db.product.findMany({
        where: { isSample: false, isFeatured: true, category: { slug: { in: ["massage-stone", "roller-guasha-pack"] } } },
        orderBy: { createdAt: "asc" },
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
        take: 10,
      }),
      db.product.findMany({
        where: { isNew: true, isSample: false },
        orderBy: { createdAt: "desc" },
        take: 12,
      }),
      db.birthMonth.findMany({
        orderBy: { monthNo: "asc" },
        include: { stones: { select: { slug: true, name: true, color: true, color2: true, chakra: true } } },
      }),
      db.property.findMany({ orderBy: { title: "asc" } }),
      db.article.findMany({ orderBy: { createdAt: "asc" }, take: 4 }),
      db.faq.findMany({ orderBy: { order: "asc" } }),
      db.stone.findMany({ select: { slug: true, name: true, color: true, color2: true, chakra: true } }),
    ]);

    return NextResponse.json({
      quickCats,
      rollers,
      rings,
      samples: samples.map((s) => ({ ...s, design: parseJson(s.designConfig, null) })),
      newArrivals,
      birthMonths,
      properties,
      articles,
      faqs,
      stones,
    });
  } catch (e) {
    console.error("home api error", e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
