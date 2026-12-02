import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("category");
  const stone = searchParams.get("stone");
  const prop = searchParams.get("property");
  const month = searchParams.get("month");
  const q = searchParams.get("q");
  const sort = searchParams.get("sort") ?? "newest";
  const min = Number(searchParams.get("min") ?? 0);
  const max = Number(searchParams.get("max") ?? 0);
  const sample = searchParams.get("sample");
  const featured = searchParams.get("featured");
  const isNew = searchParams.get("new");
  const limit = Math.min(Number(searchParams.get("limit") ?? 60), 100);
  const excludeSample = searchParams.get("excludeSample") === "1";

  const where: Record<string, unknown> = {};
  const stoneFilter: Record<string, unknown> | undefined = stone ? { slug: stone } : undefined;

  if (sample === "1") where.isSample = true;
  if (excludeSample) where.isSample = false;
  if (featured === "1") where.isFeatured = true;
  if (isNew === "1") where.isNew = true;
  if (min > 0 || max > 0) {
    const price: Record<string, number> = {};
    if (min > 0) price.gte = min;
    if (max > 0) price.lte = max;
    where.price = price;
  }
  if (cat) where.category = { slug: cat };
  if (prop) {
    where.properties = { some: { slug: prop } };
  }
  if (month) {
    const monthFilter = { birthMonths: { some: { slug: month } } };
    where.stone = stoneFilter ? { AND: [stoneFilter, monthFilter] } : monthFilter;
  } else if (stoneFilter) {
    where.stone = stoneFilter;
  }
  if (q) {
    where.OR = [{ title: { contains: q } }, { description: { contains: q } }];
  }

  const orderBy: Record<string, string>[] = [];
  if (sort === "cheap") orderBy.push({ price: "asc" });
  else if (sort === "expensive") orderBy.push({ price: "desc" });
  else if (sort === "popular") orderBy.push({ soldCount: "desc" });
  else orderBy.push({ createdAt: "desc" });

  try {
    const products = await db.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: { select: { slug: true, title: true } },
        stone: { select: { slug: true, name: true, color: true } },
        properties: { select: { slug: true, title: true } },
        reviews: { select: { rating: true } },
      },
    });
    const data = products.map((p) => {
      const ratings = p.reviews.map((r) => r.rating);
      const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : p.rating;
      return { ...p, reviews: undefined, avgRating: Number(avg.toFixed(1)), reviewCount: ratings.length };
    });
    return NextResponse.json({ products: data });
  } catch (e) {
    console.error("products api error", e);
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 });
  }
}
