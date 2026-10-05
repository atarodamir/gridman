import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/lib/static-data";

// GET /api/products?featured=1&category=slug&brand=slug&q=text
// All data is static — no database needed.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const featured = searchParams.get("featured") === "1";
  const category = searchParams.get("category");
  const brand = searchParams.get("brand");
  const q = searchParams.get("q")?.trim();

  let result = [...PRODUCTS];

  if (featured) result = result.filter((p) => p.isFeatured);
  if (q) result = result.filter((p) => p.name.includes(q));
  if (category) result = result.filter((p) => p.category?.slug === category);
  if (brand) result = result.filter((p) => p.brand?.slug === brand);

  result = result.slice(0, 24);

  return NextResponse.json({ products: result });
}
