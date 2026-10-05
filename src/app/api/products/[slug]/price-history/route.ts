import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/products/[slug]/price-history
// Returns last 6 months of price points for a product. If no
// history exists, synthetic points are generated based on the
// current price (descending from a higher past price) so the
// chart always has data to render.
// NOTE: all BigInt prices are converted to Number for JSON serialization.
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;

  try {
    const product = await db.product.findUnique({
      where: { slug },
      select: { id: true, price: true, discountPrice: true, currency: true },
    });
    if (!product) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    // Last 6 months window
    const now = new Date();
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const history = await db.priceHistory.findMany({
      where: {
        productId: product.id,
        date: { gte: sixMonthsAgo },
      },
      orderBy: { date: "asc" },
      take: 50,
    });

    // Convert BigInt → number for JSON response
    const currentPrice = Number(product.discountPrice ?? product.price);

    if (history.length === 0) {
      // ── Synthetic points: 6 monthly points descending to current
      const points: { date: string; price: number; synthetic: boolean }[] = [];
      const factors = [1.18, 1.13, 1.09, 1.05, 1.02, 1.0];
      for (let i = 0; i < 6; i++) {
        const d = new Date(sixMonthsAgo);
        d.setMonth(d.getMonth() + i);
        d.setDate(15);
        d.setHours(12, 0, 0, 0);
        const price = Math.round((currentPrice * factors[i]) / 1000) * 1000;
        points.push({ date: d.toISOString(), price, synthetic: true });
      }
      return NextResponse.json({
        productId: product.id,
        slug,
        currency: product.currency,
        currentPrice,
        points,
        source: "synthetic",
      });
    }

    const points = history.map((h) => ({
      date: h.date.toISOString(),
      price: Number(h.price),
      synthetic: false,
    }));

    return NextResponse.json({
      productId: product.id,
      slug,
      currency: product.currency,
      currentPrice,
      points,
      source: "db",
    });
  } catch (err) {
    console.error("[price-history GET]", err);
    const message = err instanceof Error ? err.message : "fetch-failed";
    return NextResponse.json({ error: "fetch-failed", message }, { status: 500 });
  }
}
