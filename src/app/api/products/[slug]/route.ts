import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/lib/static-data";

// GET /api/products/[slug] — single product (static data)
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}
