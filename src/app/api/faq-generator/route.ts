import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/faq-generator?productId=X
// LLM reads all reviews and generates 5 FAQ entries (useful for admin content generation)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const product = await db.product.findUnique({
    where: { id: productId },
    include: { brand: true, reviews: { where: { verified: true }, take: 30 } },
  });
  if (!product) {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }

  if (product.reviews.length === 0) {
    return NextResponse.json({
      faqs: [
        {
          question: `آیا ${product.name} اورجینال است؟`,
          answer: "بله، تمامی محصولات ApplePlus اورجینال و دارای گارانتی ۱۸ ماهه شرکتی هستند.",
        },
      ],
    });
  }

  const reviewText = product.reviews
    .map((r) => `${r.author} (${r.rating}★): ${r.comment}`)
    .join("\n");

  try {
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: `تو تولیدکننده محتوای SEO برای فروشگاه ApplePlus هستی. بر اساس نظرات مشتریان، ۵ سوال متداول درباره ${product.name} بساز و به هرکدام پاسخ ۲-۳ جمله‌ای فارسی بده.

محصول: ${product.name} (${product.brand?.name})
مشخصات: ${product.specs}
نظرات مشتریان:
${reviewText}

پاسخ را فقط به این فرمت JSON بده:
{
  "faqs": [
    {"question": "...", "answer": "..."},
    {"question": "...", "answer": "..."},
    {"question": "...", "answer": "..."},
    {"question": "...", "answer": "..."},
    {"question": "...", "answer": "..."}
  ]
}`,
        },
        { role: "user", content: "FAQها را بساز" },
      ],
      thinking: { type: "disabled" },
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "parse-failed" }, { status: 500 });
    }
    return NextResponse.json(JSON.parse(jsonMatch[0]));
  } catch (e) {
    console.error("[/api/faq-generator] error:", e);
    return NextResponse.json(
      { error: "gen-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
