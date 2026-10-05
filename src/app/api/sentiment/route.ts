import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/sentiment?productId=X
// LLM analyzes sentiment of all reviews for a product
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }

  const reviews = await db.review.findMany({
    where: { productId, verified: true },
    take: 50,
  });

  if (reviews.length === 0) {
    return NextResponse.json({
      overall: "neutral",
      positive: 0,
      negative: 0,
      neutral: 0,
      summary: "هنوز نظری برای تحلیل وجود ندارد.",
    });
  }

  const reviewText = reviews
    .map((r, i) => `${i + 1}. (${r.rating}★) ${r.comment}`)
    .join("\n");

  try {
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: `تحلیلگر نظرات مشتریان فروشگاه ApplePlus هستی. نظرات زیر را از نظر احساس (positive/negative/neutral) تحلیل کن.

نظرات:
${reviewText}

پاسخ را فقط به این فرمت JSON بده:
{
  "overall": "positive" | "negative" | "mixed" | "neutral",
  "positive": <تعداد نظرات مثبت>,
  "negative": <تعداد نظرات منفی>,
  "neutral": <تعداد نظرات خنثی>,
  "summary": "یک جمله فارسی خلاصه احساس کلی"
}`,
        },
        { role: "user", content: "تحلیل کن" },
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
    console.error("[/api/sentiment] error:", e);
    return NextResponse.json(
      { error: "sentiment-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
