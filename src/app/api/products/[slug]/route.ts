import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  try {
    const product = await db.product.findUnique({
      where: { slug },
      include: {
        category: true,
        stone: { include: { birthMonths: { select: { slug: true, title: true, monthNo: true } } } },
        properties: true,
        reviews: { orderBy: { createdAt: "desc" }, take: 30 },
      },
    });
    if (!product) return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });

    const related = await db.product.findMany({
      where: {
        id: { not: product.id },
        OR: [
          { categoryId: product.categoryId ?? undefined },
          { stoneId: product.stoneId ?? undefined },
        ],
        isSample: false,
      },
      take: 8,
      include: { category: { select: { title: true } }, stone: { select: { name: true, color: true } } },
    });

    return NextResponse.json({ product, related });
  } catch (e) {
    console.error("product detail error", e);
    return NextResponse.json({ error: "خطا در دریافت محصول" }, { status: 500 });
  }
}
