import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/image-search
// Body: { imageBase64: string }
// Returns: 3 most-similar products based on VLM analysis of the uploaded image
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { imageBase64?: string };
    if (!body.imageBase64) {
      return NextResponse.json({ error: "image required" }, { status: 400 });
    }

    const base64 = body.imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const dataUrl = `data:image/jpeg;base64,${base64}`;

    // Load all products for matching
    const products = await db.product.findMany({
      where: { isAvailable: true },
      include: { brand: true },
      take: 20,
    });

    const catalog = products
      .map(
        (p, i) =>
          `${i + 1}. ${p.name} (برند ${p.brand?.name ?? "نامشخص"}, ${p.description.slice(0, 80)})`
      )
      .join("\n");

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.createVision({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `تو دستیار فروشگاه موبایل ApplePlus هستی. تصویر آپلودشده را تحلیل کن و از بین این کاتالوگ، ۳ محصول که شبیه‌ترین به چیزی که کاربر احتمالاً می‌خواهد هستند را انتخاب کن:

${catalog}

پاسخ را فقط به این فرمت JSON بده (بدون متن اضافه):
{"indices": [شماره۱, شماره۲, شماره۳], "reason": "یک جمله کوتاه فارسی درباره دلیل انتخاب"

شماره‌ها باید از ۱ تا ${products.length} باشند.`,
            },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
      thinking: { type: "disabled" },
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "parse-failed", raw: text }, { status: 500 });
    }
    const parsed = JSON.parse(jsonMatch[0]) as {
      indices: number[];
      reason: string;
    };

    const matched = parsed.indices
      .filter((i) => i >= 1 && i <= products.length)
      .map((i) => products[i - 1])
      .filter(Boolean)
      .slice(0, 3);

    return NextResponse.json({
      matches: matched.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        discountPrice: p.discountPrice,
        images: p.images,
        brand: p.brand?.name ?? null,
      })),
      reason: parsed.reason,
    });
  } catch (e) {
    console.error("[/api/image-search] error:", e);
    return NextResponse.json(
      { error: "image-search-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
