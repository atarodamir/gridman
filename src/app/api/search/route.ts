import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ products: [], articles: [], stones: [] });
  try {
    const products = await db.product.findMany({
      where: {
        OR: [{ title: { contains: q } }, { description: { contains: q } }],
      },
      take: 8,
      select: {
        slug: true,
        title: true,
        price: true,
        images: true,
        stone: { select: { name: true, color: true } },
      },
    });
    const articles = await db.article.findMany({
      where: { OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] },
      take: 4,
      select: { slug: true, title: true, image: true },
    });
    const stones = await db.stone.findMany({
      where: { OR: [{ name: { contains: q } }, { description: { contains: q } }] },
      take: 6,
      select: { slug: true, name: true, color: true, color2: true },
    });
    return NextResponse.json({ products, articles, stones });
  } catch (e) {
    console.error("search error", e);
    return NextResponse.json({ products: [], articles: [], stones: [] }, { status: 500 });
  }
}
