import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/price-compare
// Body: { productName: string }
// Uses web_search to find other stores selling this product and returns aggregated price comparison
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { productName?: string };
    const productName = (body.productName ?? "").trim();
    if (!productName) {
      return NextResponse.json({ error: "productName required" }, { status: 400 });
    }

    const zai = await ZAI.create();
    const results = (await zai.functions.invoke("web_search", {
      query: `قیمت ${productName} ایران خرید`,
      num: 6,
    })) as Array<{
      url: string;
      name: string;
      snippet: string;
      host_name: string;
      date?: string;
    }>;

    // Return top results as "other stores"
    const stores = results.slice(0, 6).map((r, i) => ({
      rank: i + 1,
      store: r.host_name,
      title: r.name,
      url: r.url,
      snippet: r.snippet,
      date: r.date,
      // Simulated price comparison (in real impl: scrape the page)
      estimatedPrice: 0, // unknown without scraping
    }));

    return NextResponse.json({
      productName,
      stores,
      note: "این قیمت‌ها از جستجوی وب استخراج شده‌اند. برای قیمت دقیق به هر فروشگاه مراجعه کنید.",
    });
  } catch (e) {
    console.error("[/api/price-compare] error:", e);
    return NextResponse.json(
      { error: "compare-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
