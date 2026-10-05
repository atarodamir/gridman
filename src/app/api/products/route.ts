import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/products?featured=1&category=slug&brand=slug&q=text
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const featured = searchParams.get("featured") === "1";
  const category = searchParams.get("category");
  const brand = searchParams.get("brand");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = { isAvailable: true };
  if (featured) where.isFeatured = true;
  if (q) where.name = { contains: q };
  if (category) {
    const cat = await db.category.findUnique({ where: { slug: category } });
    if (cat) where.categoryId = cat.id;
  }
  if (brand) {
    const b = await db.brand.findUnique({ where: { slug: brand } });
    if (b) where.brandId = b.id;
  }

  const products = await db.product.findMany({
    where,
    include: { brand: true, category: true },
    orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
    take: 24,
  });

  return NextResponse.json({ products });
}
